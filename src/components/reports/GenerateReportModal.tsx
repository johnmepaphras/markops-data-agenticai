import { useState } from "react";
import { format, subDays } from "date-fns";
import { Calendar as CalendarIcon, Loader2, Check, Download, Mail, Eye } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Progress } from "@/components/ui/progress";
import { ReportTemplate } from "@/lib/reports-data";
import { cn } from "@/lib/utils";

interface GenerateReportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  template: ReportTemplate | null;
  onGenerate: (options: any) => void;
}

type GenerationStep = 'options' | 'generating' | 'complete';

const generationSteps = [
  { progress: 10, message: 'Collecting data...' },
  { progress: 30, message: 'Analyzing trends...' },
  { progress: 50, message: 'Generating insights...' },
  { progress: 70, message: 'Creating visualizations...' },
  { progress: 90, message: 'Finalizing report...' },
  { progress: 100, message: 'Done!' },
];

export function GenerateReportModal({
  open,
  onOpenChange,
  template,
  onGenerate,
}: GenerateReportModalProps) {
  const [step, setStep] = useState<GenerationStep>('options');
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState('');
  
  const [dateRange, setDateRange] = useState<{ from: Date; to: Date }>({
    from: subDays(new Date(), 7),
    to: new Date(),
  });
  
  const [sections, setSections] = useState<Record<string, boolean>>({
    'Campaign Performance': true,
    'Lead Generation': true,
    'Budget Status': true,
    'Social Media Compliance': true,
    'Competitive Analysis': false,
  });
  
  const [reportFormat, setReportFormat] = useState<'pdf' | 'pptx' | 'xlsx' | 'email'>('pdf');
  
  const [delivery, setDelivery] = useState({
    download: true,
    email: false,
    emailAddress: '',
    slack: false,
  });

  const handleGenerate = async () => {
    setStep('generating');
    
    // Simulate generation progress
    for (const stepInfo of generationSteps) {
      await new Promise(resolve => setTimeout(resolve, 600 + Math.random() * 400));
      setProgress(stepInfo.progress);
      setProgressMessage(stepInfo.message);
    }
    
    setStep('complete');
    
    onGenerate({
      templateId: template?.id,
      dateRange,
      sections: Object.entries(sections).filter(([_, v]) => v).map(([k]) => k),
      format,
      delivery,
    });
  };

  const handleClose = () => {
    onOpenChange(false);
    // Reset state after close animation
    setTimeout(() => {
      setStep('options');
      setProgress(0);
      setProgressMessage('');
    }, 200);
  };

  const toggleSection = (section: string) => {
    setSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  if (!template) return null;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {step === 'complete' ? '✅ Report Generated!' : `Generate ${template.name}`}
          </DialogTitle>
          {step === 'options' && (
            <DialogDescription>
              Configure your report options and generate.
            </DialogDescription>
          )}
        </DialogHeader>

        {step === 'options' && (
          <div className="space-y-6 py-4">
            {/* Date Range */}
            <div className="space-y-2">
              <Label>Date Range</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !dateRange && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateRange?.from ? (
                      dateRange.to ? (
                        <>
                          {format(dateRange.from, "MMM d, yyyy")} -{" "}
                          {format(dateRange.to, "MMM d, yyyy")}
                        </>
                      ) : (
                        format(dateRange.from, "MMM d, yyyy")
                      )
                    ) : (
                      <span>Pick a date range</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    initialFocus
                    mode="range"
                    defaultMonth={dateRange?.from}
                    selected={dateRange}
                    onSelect={(range) => {
                      if (range?.from && range?.to) {
                        setDateRange({ from: range.from, to: range.to });
                      }
                    }}
                    numberOfMonths={2}
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Sections */}
            <div className="space-y-2">
              <Label>Include Sections</Label>
              <div className="space-y-2">
                {Object.entries(sections).map(([section, checked]) => (
                  <div key={section} className="flex items-center space-x-2">
                    <Checkbox
                      id={section}
                      checked={checked}
                      onCheckedChange={() => toggleSection(section)}
                    />
                    <label
                      htmlFor={section}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      {section}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            {/* Format */}
            <div className="space-y-2">
              <Label>Format</Label>
              <RadioGroup
                value={reportFormat}
                onValueChange={(v) => setReportFormat(v as 'pdf' | 'pptx' | 'xlsx' | 'email')}
                className="flex flex-wrap gap-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="pdf" id="pdf" />
                  <Label htmlFor="pdf" className="font-normal">PDF</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="pptx" id="pptx" />
                  <Label htmlFor="pptx" className="font-normal">PowerPoint</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="xlsx" id="xlsx" />
                  <Label htmlFor="xlsx" className="font-normal">Excel</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="email" id="email" />
                  <Label htmlFor="email" className="font-normal">Email</Label>
                </div>
              </RadioGroup>
            </div>

            {/* Delivery */}
            <div className="space-y-3">
              <Label>Delivery</Label>
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="download"
                    checked={delivery.download}
                    onCheckedChange={(checked) => 
                      setDelivery(prev => ({ ...prev, download: !!checked }))
                    }
                  />
                  <label htmlFor="download" className="text-sm font-medium">
                    Download
                  </label>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="email"
                      checked={delivery.email}
                      onCheckedChange={(checked) => 
                        setDelivery(prev => ({ ...prev, email: !!checked }))
                      }
                    />
                    <label htmlFor="email" className="text-sm font-medium">
                      Email to:
                    </label>
                  </div>
                  {delivery.email && (
                    <Input
                      placeholder="email@company.com"
                      value={delivery.emailAddress}
                      onChange={(e) => 
                        setDelivery(prev => ({ ...prev, emailAddress: e.target.value }))
                      }
                      className="ml-6"
                    />
                  )}
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="slack"
                    checked={delivery.slack}
                    onCheckedChange={(checked) => 
                      setDelivery(prev => ({ ...prev, slack: !!checked }))
                    }
                  />
                  <label htmlFor="slack" className="text-sm font-medium">
                    Post to Slack
                  </label>
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Button variant="outline" className="flex-1" onClick={handleClose}>
                Cancel
              </Button>
              <Button className="flex-1" onClick={handleGenerate}>
                Generate Report
              </Button>
            </div>
          </div>
        )}

        {step === 'generating' && (
          <div className="py-8 space-y-6">
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="w-12 h-12 text-primary animate-spin" />
              <p className="text-sm text-muted-foreground">{progressMessage}</p>
            </div>
            <Progress value={progress} className="h-2" />
            <p className="text-center text-xs text-muted-foreground">
              {progress}% complete
            </p>
          </div>
        )}

        {step === 'complete' && (
          <div className="py-6 space-y-6">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center">
                <Check className="w-8 h-8 text-green-500" />
              </div>
              <p className="text-sm text-muted-foreground text-center">
                Your report has been generated successfully and is ready for download.
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <Button className="w-full">
                <Eye className="w-4 h-4 mr-2" />
                Preview Report
              </Button>
              <Button variant="outline" className="w-full">
                <Download className="w-4 h-4 mr-2" />
                Download {reportFormat.toUpperCase()}
              </Button>
              {delivery.email && (
                <Button variant="outline" className="w-full">
                  <Mail className="w-4 h-4 mr-2" />
                  Email Report
                </Button>
              )}
            </div>

            <p className="text-xs text-muted-foreground text-center">
              Report will be available in "Recent Reports" below.
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
