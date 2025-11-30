import { useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, X, FileImage, Loader2 } from "lucide-react";

interface ReceiptUploadProps {
  onUpload?: (files: File[]) => void;
}

interface UploadedFile {
  file: File;
  preview: string;
  status: "uploading" | "processing" | "done" | "error";
}

export function ReceiptUpload({ onUpload }: ReceiptUploadProps) {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragging(true);
    } else if (e.type === "dragleave") {
      setIsDragging(false);
    }
  }, []);

  const processFiles = (files: FileList | null) => {
    if (!files) return;

    const newFiles: UploadedFile[] = Array.from(files)
      .filter((file) => file.type.startsWith("image/"))
      .map((file) => ({
        file,
        preview: URL.createObjectURL(file),
        status: "uploading" as const,
      }));

    setUploadedFiles((prev) => [...prev, ...newFiles]);

    newFiles.forEach((uploadedFile, index) => {
      setTimeout(() => {
        setUploadedFiles((prev) =>
          prev.map((f) =>
            f.preview === uploadedFile.preview ? { ...f, status: "processing" } : f
          )
        );
        setTimeout(() => {
          setUploadedFiles((prev) =>
            prev.map((f) =>
              f.preview === uploadedFile.preview ? { ...f, status: "done" } : f
            )
          );
        }, 1500);
      }, 500 + index * 300);
    });

    onUpload?.(newFiles.map((f) => f.file));
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    processFiles(e.dataTransfer.files);
  }, []);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    processFiles(e.target.files);
  };

  const removeFile = (preview: string) => {
    setUploadedFiles((prev) => {
      const file = prev.find((f) => f.preview === preview);
      if (file) {
        URL.revokeObjectURL(file.preview);
      }
      return prev.filter((f) => f.preview !== preview);
    });
  };

  return (
    <Card data-testid="receipt-upload">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <FileImage className="h-5 w-5" />
          Upload Receipts
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            isDragging
              ? "border-primary bg-primary/5"
              : "border-muted-foreground/25 hover:border-primary/50"
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileInput}
            className="hidden"
            id="receipt-upload"
            data-testid="input-receipt-upload"
          />
          <label
            htmlFor="receipt-upload"
            className="cursor-pointer flex flex-col items-center gap-3"
          >
            <div className="p-4 rounded-full bg-primary/10">
              <Upload className="h-8 w-8 text-primary" />
            </div>
            <div>
              <p className="font-medium">Drop receipts here or click to upload</p>
              <p className="text-sm text-muted-foreground mt-1">
                Supports JPG, PNG, HEIC
              </p>
            </div>
          </label>
        </div>

        {uploadedFiles.length > 0 && (
          <div className="grid grid-cols-2 gap-4">
            {uploadedFiles.map((uploadedFile) => (
              <div
                key={uploadedFile.preview}
                className="relative group rounded-lg overflow-hidden border"
              >
                <img
                  src={uploadedFile.preview}
                  alt="Receipt preview"
                  className="w-full h-32 object-cover"
                />
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  {uploadedFile.status === "uploading" && (
                    <div className="flex items-center gap-2 text-white text-sm">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Uploading...
                    </div>
                  )}
                  {uploadedFile.status === "processing" && (
                    <div className="flex items-center gap-2 text-white text-sm">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Processing...
                    </div>
                  )}
                  {uploadedFile.status === "done" && (
                    <div className="text-green-400 text-sm font-medium">
                      Done
                    </div>
                  )}
                </div>
                <Button
                  variant="destructive"
                  size="icon"
                  className="absolute top-2 right-2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => removeFile(uploadedFile.preview)}
                  data-testid="button-remove-receipt"
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
