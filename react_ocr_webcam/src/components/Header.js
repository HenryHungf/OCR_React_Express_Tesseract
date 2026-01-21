import React from "react";
import "./Header.css";

function Header({ onDownload }) {
  return (
    <header className="app-header">
      {/* LEFT */}
      <div className="header-left">BÁO CÁO THỰC TẬP TDS – NGUYỄN HỮU HÙNG</div>

      {/* CENTER */}
      <div className="header-center">OCR – Text Conversion</div>

      {/* RIGHT */}
      <div className="header-right">
        <button className="btn-download" onClick={onDownload}>
          ⬇ Download Text
        </button>
      </div>
    </header>
  );
}

export default Header;
