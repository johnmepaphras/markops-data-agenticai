import { useState, useRef, useEffect } from "react";
import { Send, Mic, MicOff, Paperclip, FileText, X, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { AnalyticsService } from "@/services/analytics.service";
import { mapAnalyticsToRichContent } from "@/lib/analytics-mapper";

export interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  file?: File;
}

interface ChatInputProps {
  onSend: (message: string, data?: any) => void;
  disabled?: boolean;
  placeholder?: string;
  maxLength?: number;
}

const ACCEPTED_FILE_TYPES = [
  "application/pdf",
  "text/csv",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/json",
];

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export function ChatInput({
  onSend,
  disabled,
  placeholder = "Ask about campaign performance or upload a report...",
  maxLength = 2000
}: ChatInputProps) {
  const [input, setInput] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [reportId, setReportId] = useState<number | null>(null);
  const [metrics, setMetrics] = useState<string[]>([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isComputing, setIsComputing] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showComputePopup, setShowComputePopup] = useState(false);


  useEffect(() => {
    // Initialize speech recognition if available
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      recognitionInstance.continuous = false;
      recognitionInstance.interimResults = true;
      recognitionInstance.lang = 'en-US';

      recognitionInstance.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0].transcript)
          .join('');
        setInput(transcript);
      };

      recognitionInstance.onend = () => {
        setIsRecording(false);
      };

      recognitionInstance.onerror = () => {
        setIsRecording(false);
      };

      setRecognition(recognitionInstance);
    }
  }, []);



const handleSend = async () => {
  if (!uploadedFiles.length) return;

  try {
    const file = uploadedFiles[0].file!;
    await AnalyticsService.uploadFile(file);

    const reportsRes = await AnalyticsService.getReports();

    onSend("File uploaded successfully. Select a report to compute metrics.", {
      type: "reports",
      reports: reportsRes.data.data || reportsRes.data,
    });

    setUploadedFiles([]);
  } catch (e) {
    console.error(e);
  }
};




  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const toggleRecording = () => {
    if (!recognition) return;

    if (isRecording) {
      recognition.stop();
      setIsRecording(false);
    } else {
      recognition.start();
      setIsRecording(true);
    }
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    if (value.length <= maxLength) {
      setInput(value);
    }

    // Auto-resize
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`;
    }
  };

  const processFiles = (files: File[]) => {
    const validFiles = files.filter(
      (file) =>
        ACCEPTED_FILE_TYPES.includes(file.type) ||
        file.name.endsWith(".csv")
    );

    const mapped: UploadedFile[] = validFiles.map((file) => ({
      id: `file_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      name: file.name,
      size: file.size,
      type: file.type,
      file,
    }));

    setUploadedFiles((prev) => [...prev, ...mapped]);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) processFiles(Array.from(e.target.files));
    e.target.value = "";
  };


  const removeFile = (fileId: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== fileId));
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    processFiles(files);
  };

  const handleAttachClick = () => {
    fileInputRef.current?.click();
  };

//  const handleCompute = async () => {
//     if (!selectedReport || metrics.length === 0 || !startDate || !endDate)
//       return;

//     try {
//       setIsComputing(true);

//       const reportId = selectedReport.id;

//       await AnalyticsService.getReportById(reportId);

//       const computeRes = await AnalyticsService.computeMetrics({
//         source_type: "file",
//         source_id: reportId,
//         metrics,
//         filters: {
//           start_date: startDate,
//           end_date: endDate,
//         },
//       });

//       const requestId = computeRes.data.analytics_request_id ;

//       let result;
//       for (let i = 0; i < 10; i++) {
//         await new Promise((r) => setTimeout(r, 2000));
//         const res = await AnalyticsService.getComputedData(requestId);
//         if (res.data.status === "completed") {
//           result = res.data;
//           break;
//         }
//       }

//       if (result?.data) {
//         const richContent = mapAnalyticsToRichContent(result.data);
//         onSend(
//           "Here’s a detailed performance analysis based on your uploaded report:",
//           richContent
//         );
//       }
//     } catch (e) {
//       console.error(e);
//     } finally {
//       setIsComputing(false);
//     }
//   };

  return (
    <div
      className={cn(
        "border-t border-border bg-background/50 backdrop-blur-sm p-4 space-y-2 transition-colors",
        isDragging && "bg-primary/5 border-primary/50"
      )}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".pdf,.csv,.xls,.xlsx,.json"
        onChange={handleFileSelect}
        className="hidden"
      />
      {uploadProgress !== null && <Progress value={uploadProgress} />}
      {/* Uploaded Files Preview */}
      {uploadedFiles.length > 0 && (
        <div className="flex flex-wrap gap-2 pb-2">
          {uploadedFiles.map((file) => (
            <div
              key={file.id}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-primary/10 border border-primary/20"
            >
              <FileText className="w-4 h-4 text-primary" />
              <div className="flex flex-col">
                <span className="text-sm font-medium text-foreground truncate max-w-[150px]">
                  {file.name}
                </span>
                <span className="text-[10px] text-muted-foreground">
                  {formatFileSize(file.size)}
                </span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-5 w-5 hover:bg-destructive/20 hover:text-destructive"
                onClick={() => removeFile(file.id)}
              >
                <X className="w-3 h-3" />
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Drag Overlay */}
      {isDragging && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm z-10 rounded-lg border-2 border-dashed border-primary/50">
          <div className="flex flex-col items-center gap-2 text-primary">
            <Upload className="w-8 h-8" />
            <span className="text-sm font-medium">Drop your marketing report here</span>
            <span className="text-xs text-muted-foreground">PDF, CSV, Excel, or JSON</span>
          </div>
        </div>
      )} 

   
      <div className="flex items-end gap-3">
        {/* Attach Button */}
        <Button
          variant="ghost"
          size="icon"
          className="shrink-0 h-10 w-10 hover:bg-primary/10 hover:text-primary"
          disabled={disabled}
          onClick={handleAttachClick}
          title="Upload marketing report"
        >
          <Paperclip className="h-5 w-5" />
        </Button>

        {/* Voice Input Button */}
        {recognition && (
          <Button
            variant={isRecording ? "destructive" : "ghost"}
            size="icon"
            className={cn("shrink-0 h-10 w-10", isRecording && "animate-pulse")}
            onClick={toggleRecording}
            disabled={disabled}
          >
            {isRecording ? (
              <MicOff className="h-5 w-5" />
            ) : (
              <Mic className="h-5 w-5" />
            )}
          </Button>
        )}

        {/* Input Area */}
        <div className="flex-1 relative">
          <Textarea
            ref={textareaRef}
            value={input}
            onChange={handleTextareaChange}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={disabled}
            className="min-h-[44px] max-h-[150px] resize-none pr-20 py-3"
            rows={1}
          />

          {/* Character Counter */}
          <div className="absolute bottom-2 right-2 text-xs text-muted-foreground">
            {input.length}/{maxLength}
          </div>
        </div>

        {/* Send Button */}
        <Button
          onClick={handleSend}
          disabled={(!input.trim() && uploadedFiles.length === 0) || disabled}
          className="shrink-0 h-10 w-10 rounded-full bg-gradient-to-r from-primary to-accent hover:opacity-90"
          size="icon"
        >
          <Send className="h-5 w-5" />
        </Button>
      </div>

      {/* Recording Indicator */}
      {isRecording && (
        <div className="flex items-center gap-2 text-sm text-destructive">
          <span className="w-2 h-2 rounded-full bg-destructive animate-pulse" />
          Listening... Speak now
        </div>
      )}

      {/* File Upload Hint */}
      <div className="flex items-center justify-center gap-2">
        <p className="text-xs text-muted-foreground text-center">
          AI can make mistakes. Please verify important data.
        </p>
        <span className="text-xs text-muted-foreground">•</span>
        <p className="text-xs text-muted-foreground flex items-center gap-1">
          <Upload className="w-3 h-3" />
          Drag & drop or click to upload reports
        </p>
      </div>
    </div>
    
  );
}



// Extend Window interface for speech recognition
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}
