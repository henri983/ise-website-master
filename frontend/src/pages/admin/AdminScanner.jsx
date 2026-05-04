import React, { useEffect, useMemo, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { checkInTicket, verifyTicket } from "../../services/ticketService";

function AdminScanner() {
  const scannerRef = useRef(null);
  const scannerRegionId = "ise-qr-reader";

  const [qrCode, setQrCode] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [cameraError, setCameraError] = useState("");

  const detectedFormat = useMemo(() => {
    if (!qrCode.trim()) {
      return "empty";
    }

    try {
      const parsed = JSON.parse(qrCode);

      if (parsed?.qrCode) {
        return "json";
      }

      return "json-invalid";
    } catch {
      if (qrCode.trim().startsWith("ISE-")) {
        return "raw";
      }

      return "unknown";
    }
  }, [qrCode]);

  const formatLabel = {
    empty: "Aucun QR Code saisi",
    json: "Format JSON ISE détecté",
    "json-invalid": "JSON détecté mais champ qrCode manquant",
    raw: "Format brut ISE détecté",
    unknown: "Format inconnu"
  };

  const normalizeQrCode = (value) => {
    const trimmedValue = value.trim();

    try {
      const parsed = JSON.parse(trimmedValue);

      if (parsed?.qrCode) {
        return parsed.qrCode;
      }

      return trimmedValue;
    } catch {
      return trimmedValue;
    }
  };

  const verifyScannedValue = async (value) => {
    setError("");
    setResult(null);

    if (!value.trim()) {
      setError("Aucun QR Code à vérifier.");
      return;
    }

    try {
      setLoading(true);

      const normalizedQrCode = normalizeQrCode(value);

      const data = await verifyTicket(normalizedQrCode);

      setResult({
        ...data,
        scannedInput: value,
        normalizedQrCode
      });
    } catch (err) {
      setError(err.response?.data?.message || "Billet invalide.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (event) => {
    event.preventDefault();

    await verifyScannedValue(qrCode);
  };

  const handleVerifyJsonDirectly = async () => {
    setError("");
    setResult(null);

    if (!qrCode.trim()) {
      setError("Colle le contenu du QR Code à vérifier.");
      return;
    }

    try {
      setLoading(true);

      const data = await verifyTicket(qrCode.trim());

      setResult({
        ...data,
        scannedInput: qrCode,
        normalizedQrCode: data.scannedQrCode || normalizeQrCode(qrCode)
      });
    } catch (err) {
      setError(err.response?.data?.message || "Billet invalide.");
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async () => {
    if (!result?.ticket?.id) {
      return;
    }

    try {
      setLoading(true);
      const data = await checkInTicket(result.ticket.id);

      setResult({
        ...result,
        valid: false,
        message: data.message,
        ticket: {
          ...result.ticket,
          status: "used"
        }
      });
    } catch (err) {
      setError(err.response?.data?.message || "Impossible de valider l’entrée.");
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setQrCode("");
    setResult(null);
    setError("");
    setCameraError("");
  };

  const startCameraScanner = async () => {
    setCameraError("");
    setCameraLoading(true);

    try {
      if (scannerRef.current) {
        await stopCameraScanner();
      }

      const html5QrCode = new Html5Qrcode(scannerRegionId);
      scannerRef.current = html5QrCode;

      const cameras = await Html5Qrcode.getCameras();

      if (!cameras || cameras.length === 0) {
        setCameraError("Aucune caméra détectée.");
        setCameraLoading(false);
        return;
      }

      const selectedCameraId = cameras[0].id;

      await html5QrCode.start(
        selectedCameraId,
        {
          fps: 10,
          qrbox: {
            width: 260,
            height: 260
          }
        },
        async (decodedText) => {
          setQrCode(decodedText);
          setCameraActive(false);

          await stopCameraScanner();
          await verifyScannedValue(decodedText);
        },
        () => {
          // On ignore les erreurs de scan répétées pendant que la caméra cherche un QR Code.
        }
      );

      setCameraActive(true);
    } catch (err) {
      setCameraError(
        "Impossible d’activer la caméra. Vérifie les permissions du navigateur."
      );
      console.error("Erreur caméra QR Code :", err);
    } finally {
      setCameraLoading(false);
    }
  };

  const stopCameraScanner = async () => {
    try {
      if (scannerRef.current) {
        const scanner = scannerRef.current;

        if (scanner.isScanning) {
          await scanner.stop();
        }

        await scanner.clear();
        scannerRef.current = null;
      }
    } catch (err) {
      console.error("Erreur arrêt scanner :", err);
    } finally {
      setCameraActive(false);
    }
  };

  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        stopCameraScanner();
      }
    };
  }, []);

  return (
    <main className="page">
      <section className="admin-header">
        <div>
          <span className="section-kicker">Scanner</span>
          <h1>Contrôle QR Code</h1>
          <p>
            Scanne le QR Code avec la caméra ou colle son contenu manuellement.
            Le scanner accepte le JSON généré par ISE et la valeur brute ISE-.
          </p>
        </div>
      </section>

      <section className="scanner-layout">
        <div className="scanner-card">
          <div className="scanner-mode-card">
            <span className="section-kicker">Caméra</span>
            <h2>Scanner avec la webcam</h2>

            <div id={scannerRegionId} className="camera-reader"></div>

            {cameraError && <div className="alert-error">{cameraError}</div>}

            <div className="scanner-buttons">
              {!cameraActive ? (
                <button
                  type="button"
                  className="btn-primary full-width"
                  onClick={startCameraScanner}
                  disabled={cameraLoading || loading}
                >
                  {cameraLoading ? "Activation..." : "Activer la caméra"}
                </button>
              ) : (
                <button
                  type="button"
                  className="btn-secondary full-width"
                  onClick={stopCameraScanner}
                >
                  Arrêter la caméra
                </button>
              )}
            </div>

            <div className="scanner-help">
              <strong>Conseils :</strong>
              <span>Autorise l’accès caméra dans le navigateur.</span>
              <span>Présente le QR Code dans le carré de scan.</span>
              <span>Utilise le mode manuel si la caméra n’est pas disponible.</span>
            </div>
          </div>

          <form onSubmit={handleVerify} className="scanner-manual-form">
            <div className="scanner-topline">
              <label>Contenu du QR Code</label>
              <span className={`scanner-format ${detectedFormat}`}>
                {formatLabel[detectedFormat]}
              </span>
            </div>

            <textarea
              value={qrCode}
              onChange={(event) => setQrCode(event.target.value)}
              placeholder='Exemple JSON : {"app":"ISE","ticketId":"...","qrCode":"ISE-...","status":"valid"}'
            />

            <div className="scanner-buttons">
              <button className="btn-primary full-width" disabled={loading}>
                {loading ? "Vérification..." : "Vérifier le billet"}
              </button>

              <button
                type="button"
                className="btn-secondary full-width"
                onClick={handleVerifyJsonDirectly}
                disabled={loading || !qrCode.trim()}
              >
                Vérifier en mode backend
              </button>

              <button
                type="button"
                className="btn-secondary full-width"
                onClick={handleClear}
                disabled={loading}
              >
                Effacer
              </button>
            </div>

            <div className="scanner-help">
              <strong>Formats acceptés :</strong>
              <span>ISE-...</span>
              <span>{`{"qrCode":"ISE-..."}`}</span>
            </div>
          </form>
        </div>

        <div className="scanner-result-card">
          <h2>Résultat</h2>

          {error && <div className="alert-error">{error}</div>}

          {!error && !result && (
            <div className="empty-state">
              Aucun billet vérifié pour le moment.
            </div>
          )}

          {result && (
            <div className={result.valid ? "scan-valid" : "scan-invalid"}>
              <strong>{result.message}</strong>

              <div className="scan-details">
                <span>QR Code reconnu</span>
                <p>{result.normalizedQrCode || result.scannedQrCode}</p>

                <span>Événement</span>
                <p>{result.ticket.event_title}</p>

                <span>Billet</span>
                <p>{result.ticket.ticket_name}</p>

                <span>Participant</span>
                <p>
                  {result.ticket.first_name} {result.ticket.last_name}
                  <br />
                  {result.ticket.email}
                </p>

                <span>Statut</span>
                <p>{result.ticket.status}</p>
              </div>

              {result.valid && (
                <button
                  className="btn-primary full-width"
                  onClick={handleCheckIn}
                  disabled={loading}
                >
                  Marquer comme utilisé
                </button>
              )}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default AdminScanner;