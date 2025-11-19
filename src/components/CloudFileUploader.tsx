import { useState, useRef } from "react";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Card, CardContent } from "./ui/card";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { 
  Upload, 
  Cloud, 
  HardDrive, 
  FileText,
  Image as ImageIcon,
  X,
  Check,
  Loader2
} from "lucide-react";
import { toast } from "sonner@2.0.3";
import { complianceUploadService } from "../utils/complianceUploadService";

interface CloudFileUploaderProps {
  open: boolean;
  onClose: () => void;
  onFilesSelected: (files: string[]) => void; // Returns URLs of uploaded files
  accept?: string;
  multiple?: boolean;
  title?: string;
  description?: string;
  fileType?: "image" | "document";
  brandId?: string; // Required for document uploads
  productId?: string; // Optional for product-specific documents
}

export function CloudFileUploader({
  open,
  onClose,
  onFilesSelected,
  accept = "image/*",
  multiple = true,
  title = "Upload Files",
  description = "Choose files from your computer or cloud storage",
  fileType = "image",
  brandId,
  productId
}: CloudFileUploaderProps) {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploadedUrls, setUploadedUrls] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({ current: 0, total: 0 });
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFiles(Array.from(e.target.files));
    }
  };

  const handleFiles = (files: File[]) => {
    const validFiles = files.filter(file => {
      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        toast.error(`${file.name} is too large. Max size is 10MB.`);
        return false;
      }
      
      // Validate file type
      if (fileType === "image" && !file.type.startsWith("image/")) {
        toast.error(`${file.name} is not a valid image file.`);
        return false;
      }
      
      return true;
    });

    if (multiple) {
      setSelectedFiles(prev => [...prev, ...validFiles]);
    } else {
      setSelectedFiles(validFiles.slice(0, 1));
    }
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const simulateUpload = async (file: File): Promise<string> => {
    // For images, convert to base64 (DAM will handle these)
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        resolve(reader.result as string);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) {
      toast.error("Please select at least one file");
      return;
    }

    setIsUploading(true);
    setUploadProgress({ current: 0, total: selectedFiles.length });
    
    try {
      let urls: string[];
      
      // For documents, upload to Supabase Storage
      if (fileType === "document") {
        if (!brandId) {
          toast.error("Brand ID is required for document uploads");
          setIsUploading(false);
          return;
        }
        
        const results = await complianceUploadService.uploadDocuments(
          selectedFiles,
          brandId,
          productId,
          (current, total) => setUploadProgress({ current, total })
        );
        
        urls = results.map(r => r.url);
      } else {
        // For images, use base64 (for DAM compatibility)
        urls = await Promise.all(selectedFiles.map(simulateUpload));
      }
      
      setUploadedUrls(urls);
      onFilesSelected(urls);
      toast.success(`${selectedFiles.length} file(s) uploaded successfully`);
      handleClose();
    } catch (error) {
      toast.error(`Failed to upload files: ${error instanceof Error ? error.message : 'Unknown error'}`);
      console.error('Upload error:', error);
    } finally {
      setIsUploading(false);
      setUploadProgress({ current: 0, total: 0 });
    }
  };

  const handleClose = () => {
    setSelectedFiles([]);
    setUploadedUrls([]);
    setDragActive(false);
    onClose();
  };

  const handleGoogleDrive = () => {
    toast.info("Google Drive integration coming soon. For now, download files from Google Drive and upload from computer.");
  };

  const handleDropbox = () => {
    toast.info("Dropbox integration coming soon. For now, download files from Dropbox and upload from computer.");
  };

  const handleBox = () => {
    toast.info("Box integration coming soon. For now, download files from Box and upload from computer.");
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-3xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="computer" className="flex-1">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="computer">
              <HardDrive className="h-4 w-4 mr-2" />
              Computer
            </TabsTrigger>
            <TabsTrigger value="google" onClick={(e) => {
              e.preventDefault();
              handleGoogleDrive();
            }}>
              <Cloud className="h-4 w-4 mr-2" />
              Google Drive
            </TabsTrigger>
            <TabsTrigger value="dropbox" onClick={(e) => {
              e.preventDefault();
              handleDropbox();
            }}>
              <Cloud className="h-4 w-4 mr-2" />
              Dropbox
            </TabsTrigger>
            <TabsTrigger value="box" onClick={(e) => {
              e.preventDefault();
              handleBox();
            }}>
              <Cloud className="h-4 w-4 mr-2" />
              Box
            </TabsTrigger>
          </TabsList>

          <TabsContent value="computer" className="space-y-4 mt-4">
            {/* Drag and Drop Area */}
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                dragActive ? "border-primary bg-primary/5" : "border-muted-foreground/25"
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="flex flex-col items-center gap-2 cursor-pointer">
                <Upload className="h-10 w-10 text-muted-foreground" />
                <div>
                  <p className="text-base">
                    Drag and drop {fileType === "image" ? "images" : "files"} here
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    or click to browse your computer
                  </p>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  {fileType === "image" 
                    ? "Supports: JPG, PNG, GIF, WebP (max 10MB each)"
                    : "Supports: PDF, DOC, DOCX, images (max 10MB each)"}
                </p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept={accept}
                multiple={multiple}
                onChange={handleFileInput}
                className="hidden"
              />
            </div>

            {/* Selected Files Preview */}
            {selectedFiles.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm">
                    Selected Files ({selectedFiles.length})
                  </h4>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedFiles([])}
                  >
                    Clear All
                  </Button>
                </div>
                <div className="grid grid-cols-3 gap-3 max-h-64 overflow-y-auto border rounded-lg p-3">
                  {selectedFiles.map((file, index) => (
                    <Card key={index} className="relative group">
                      <CardContent className="p-2">
                        {fileType === "image" && file.type.startsWith("image/") ? (
                          <div className="aspect-square rounded overflow-hidden bg-muted mb-2">
                            <ImageWithFallback
                              src={URL.createObjectURL(file)}
                              alt={file.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ) : (
                          <div className="aspect-square rounded bg-muted mb-2 flex items-center justify-center">
                            <FileText className="h-8 w-8 text-muted-foreground" />
                          </div>
                        )}
                        <p className="text-xs truncate" title={file.name}>
                          {file.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {(file.size / 1024).toFixed(1)} KB
                        </p>
                        <Button
                          variant="destructive"
                          size="icon"
                          className="absolute -top-2 -right-2 h-6 w-6 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeFile(index);
                          }}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>

          {/* Placeholder tabs for cloud services */}
          <TabsContent value="google" className="mt-4">
            <Card>
              <CardContent className="p-8 text-center">
                <Cloud className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg mb-2">Google Drive Integration</h3>
                <p className="text-sm text-muted-foreground">
                  Connect your Google Drive account to access and upload files directly.
                  This feature is coming soon.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="dropbox" className="mt-4">
            <Card>
              <CardContent className="p-8 text-center">
                <Cloud className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg mb-2">Dropbox Integration</h3>
                <p className="text-sm text-muted-foreground">
                  Connect your Dropbox account to access and upload files directly.
                  This feature is coming soon.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="box" className="mt-4">
            <Card>
              <CardContent className="p-8 text-center">
                <Cloud className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg mb-2">Box Integration</h3>
                <p className="text-sm text-muted-foreground">
                  Connect your Box account to access and upload files directly.
                  This feature is coming soon.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Footer Buttons */}
        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button variant="outline" onClick={handleClose} disabled={isUploading}>
            Cancel
          </Button>
          <Button onClick={handleUpload} disabled={selectedFiles.length === 0 || isUploading}>
            {isUploading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {uploadProgress.total > 0 ? `Uploading ${uploadProgress.current}/${uploadProgress.total}...` : 'Uploading...'}
              </>
            ) : (
              <>
                <Check className="mr-2 h-4 w-4" />
                Upload {selectedFiles.length > 0 ? `(${selectedFiles.length})` : ""}
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
