import React, { useRef, useState, useCallback, createRef } from "react";
import Header from "./components/Header";
import Webcam from "react-webcam";
import axios from "axios";
import {
  Grid,
  Button,
  Icon,
  Message,
  Loader,
  Header as SUIHeader,
} from "semantic-ui-react";

function App() {
  const webcamRef = useRef(null);
  const fileInputRef = createRef();

  const [imgSrc, setImgSrc] = useState(null);
  const [textOcr, setTextOcr] = useState("");
  const [load, setLoad] = useState(false);

  // ===== DOWNLOAD TEXT =====
  const handleDownloadText = () => {
    if (!textOcr) {
      alert("Chưa có nội dung OCR");
      return;
    }

    const blob = new Blob([textOcr], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "ocr_result.txt";
    a.click();

    URL.revokeObjectURL(url);
  };

  // ===== CAPTURE CAMERA =====
  const capture = useCallback(() => {
    setLoad(true);
    const imageSrc = webcamRef.current.getScreenshot();

    axios
      .post("http://localhost:5000/capture", { img: imageSrc })
      .then((res) => {
        setTextOcr(res.data.text);
        setImgSrc(imageSrc);
        setLoad(false);
      })
      .catch(() => setLoad(false));
  }, []);

  // ===== UPLOAD IMAGE =====
  const upload = (file) => {
    setLoad(true);
    const formData = new FormData();
    formData.append("file", file);

    axios
      .post("http://localhost:5000/upload", formData)
      .then((res) => {
        setTextOcr(res.data.text);
        setImgSrc(res.data.image);
        setLoad(false);
      })
      .catch(() => setLoad(false));
  };

  return (
    <>
      {/* ===== HEADER GẮN TẠI ĐÂY ===== */}
      <Header onDownload={handleDownloadText} />

      <Grid divided>
        {/* ===== CAMERA + UPLOAD ===== */}
        <Grid.Column width={8}>
          <center>
            <Webcam
              ref={webcamRef}
              audio={false}
              screenshotFormat="image/jpeg"
              style={{ transform: "scaleX(-1)" }} // FIX LẬT CAM
            />

            <div style={{ marginTop: 20 }}>
              <Button color="green" onClick={capture}>
                <Icon name="camera" /> Capture
              </Button>

              <Button
                color="blue"
                onClick={() => fileInputRef.current.click()}
                style={{ marginLeft: 10 }}
              >
                <Icon name="upload" /> Upload
              </Button>

              <input
                ref={fileInputRef}
                type="file"
                hidden
                accept="image/*"
                onChange={(e) => upload(e.target.files[0])}
              />
            </div>
          </center>
        </Grid.Column>

        {/* ===== RESULT ===== */}
        <Grid.Column width={8}>
          {load ? (
            <Loader active inline="centered" size="large">
              OCR Processing...
            </Loader>
          ) : imgSrc ? (
            <>
              <SUIHeader>Result</SUIHeader>
              <img src={imgSrc} alt="result" style={{ width: "100%" }} />
              <Message color="orange" style={{ marginTop: 10 }}>
                <pre style={{ whiteSpace: "pre-wrap" }}>{textOcr}</pre>
              </Message>
            </>
          ) : (
            <SUIHeader>No data</SUIHeader>
          )}
        </Grid.Column>
      </Grid>
    </>
  );
}

export default App;
