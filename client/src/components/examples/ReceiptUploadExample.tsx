import { ReceiptUpload } from "../ReceiptUpload";

export default function ReceiptUploadExample() {
  return <ReceiptUpload onUpload={(files) => console.log("Uploaded:", files)} />;
}
