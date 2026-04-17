import Image from "next/image";
import { FaFacebook, FaInstagram, FaTiktok } from "react-icons/fa";

export default function Footer() {
  return (
    <footer
      style={{
        background: "#fff",
        textAlign: "center",
        padding: "40px 20px",
      }}
    >
      <Image
        src="/image_tour/logo1.png"
        alt="Quest Tour"
        width={130}
        height={80}
        style={{ marginBottom: "20px" }}
      />

      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: "20px",
          marginBottom: "20px",
        }}
      >
        <FaFacebook size={32} />
        <FaInstagram size={32} />
        <FaTiktok size={32} />
      </div>

      <p>207 Giải Phóng, Đồng Tâm, Hai Bà Trưng, Hà Nội</p>
      <small>@2026</small>
    </footer>
  );
}
