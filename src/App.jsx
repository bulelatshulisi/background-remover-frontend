import { useState } from "react";
import "./App.css";

const API_URL = "http://178.105.51.17:8000/remove-background/multiple";

function App() {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState(null);
  const [error, setError] = useState("");

  const validateAndSetFiles = (files) => {
    const fileArray = Array.from(files);

    setError("");
    setDownloadUrl(null);

    if (fileArray.length === 0) return;

    const imageFiles = fileArray.filter((file) =>
      file.type.startsWith("image/")
    );

    if (imageFiles.length !== fileArray.length) {
      setError("Please upload images only.");
      return;
    }

    previews.forEach((preview) => URL.revokeObjectURL(preview.url));

    setSelectedFiles(imageFiles);

    const newPreviews = imageFiles.map((file) => ({
      name: file.name,
      size: formatFileSize(file.size),
      url: URL.createObjectURL(file),
    }));

    setPreviews(newPreviews);
  };

  const handleFileChange = (event) => {
    validateAndSetFiles(event.target.files);
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);

    validateAndSetFiles(event.dataTransfer.files);
  };

  const handleRemoveBackground = async () => {
    if (selectedFiles.length === 0) {
      setError("Please select at least one image.");
      return;
    }

    setIsProcessing(true);
    setError("");
    setDownloadUrl(null);

    try {
      const formData = new FormData();

      selectedFiles.forEach((file) => {
        formData.append("files", file);
      });

      const response = await fetch(API_URL, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        let message = "Failed to remove backgrounds.";

        try {
          const errorData = await response.json();
          message = errorData.detail || message;
        } catch {
          // ignore json parse error
        }

        throw new Error(message);
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);

      setDownloadUrl(url);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setIsProcessing(false);
    }
  };

  const clearImages = () => {
    previews.forEach((preview) => URL.revokeObjectURL(preview.url));

    setSelectedFiles([]);
    setPreviews([]);
    setDownloadUrl(null);
    setError("");
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <main className="app">
      <section className="left-panel">
        <div className="brand">
          <div className="brand-mark">BG</div>
          <span>Background Remover</span>
        </div>

        <div className="hero-content">
          <p className="eyebrow">AI image cleanup tool</p>

          <h1>Remove backgrounds from your images.</h1>

          <p className="hero-text">
            Upload multiple images, process them in one go, and download the
            transparent PNG results as a ZIP file.
          </p>

          <div className="feature-list">
            <div>
              <strong>Multiple images</strong>
              <span>Batch upload and batch download.</span>
            </div>

            <div>
              <strong>Transparent PNG</strong>
              <span>Perfect for products, profiles, and designs.</span>
            </div>

            <div>
              <strong>Simple workflow</strong>
              <span>Select, process, download. Done.</span>
            </div>
          </div>
        </div>
      </section>

      <section className="right-panel">
        <div className="tool-card">
          <div className="tool-card-header">
            <div>
              <h2>Upload images</h2>
              <p>Choose images or drag them into the upload area.</p>
            </div>

            {selectedFiles.length > 0 && (
              <button
                type="button"
                className="clear-button"
                onClick={clearImages}
                disabled={isProcessing}
              >
                Clear
              </button>
            )}
          </div>

          <label
            className={`dropzone ${isDragging ? "dragging" : ""}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileChange}
            />

            <div className="dropzone-icon">↑</div>

            <h3>Drop your images here</h3>

            <p>or click to browse from your computer</p>

            <span>PNG, JPG, JPEG, WEBP</span>
          </label>

          {error && <div className="error-box">{error}</div>}

          {previews.length > 0 && (
            <div className="selected-section">
              <div className="selected-header">
                <h3>Selected files</h3>
                <span>
                  {selectedFiles.length} image
                  {selectedFiles.length > 1 ? "s" : ""}
                </span>
              </div>

              <div className="preview-grid">
                {previews.map((preview) => (
                  <div className="preview-card" key={preview.url}>
                    <img src={preview.url} alt={preview.name} />

                    <div className="preview-info">
                      <p>{preview.name}</p>
                      <span>{preview.size}</span>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                className="process-button"
                onClick={handleRemoveBackground}
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <>
                    <span className="spinner"></span>
                    Removing backgrounds...
                  </>
                ) : (
                  "Remove backgrounds"
                )}
              </button>
            </div>
          )}

          {downloadUrl && (
            <div className="success-box">
              <div>
                <h3>Done. Your images are ready.</h3>
                <p>Download your processed transparent PNGs as a ZIP file.</p>
              </div>

              <a
                href={downloadUrl}
                download="background_removed_images.zip"
                className="download-button"
              >
                Download ZIP
              </a>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default App;