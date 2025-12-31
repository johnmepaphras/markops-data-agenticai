import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { CalendarIcon, Image, Video, X } from "lucide-react";
import { format } from "date-fns";
import { PLATFORM_CONFIG, type SocialPlatform } from "@/lib/social-data";

interface SchedulePostModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSchedule: (data: SchedulePostData) => void;
}

export interface SchedulePostData {
  platforms: SocialPlatform[];
  content: string;
  scheduledDate: Date;
  scheduledTime: string;
  campaign?: string;
  tags: string[];
}

const campaigns = ["Q4 Brand Awareness", "Holiday Sale", "Product Launch", "Customer Stories", "Industry Insights"];
const suggestedTags = ["marketing", "analytics", "AI", "growth", "tips", "announcement"];

const CHARACTER_LIMITS: Record<SocialPlatform, number> = {
  twitter: 280,
  linkedin: 3000,
  facebook: 63206,
  instagram: 2200,
};

export function SchedulePostModal({
  open,
  onOpenChange,
  onSchedule,
}: SchedulePostModalProps) {
  const [selectedPlatforms, setSelectedPlatforms] = useState<SocialPlatform[]>([]);
  const [content, setContent] = useState("");
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [time, setTime] = useState("09:00");
  const [campaign, setCampaign] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const togglePlatform = (platform: SocialPlatform) => {
    setSelectedPlatforms((prev) =>
      prev.includes(platform)
        ? prev.filter((p) => p !== platform)
        : [...prev, platform]
    );
  };

  const toggleTag = (tag: string) => {
    setTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const getCharacterLimit = () => {
    if (selectedPlatforms.length === 0) return null;
    return Math.min(...selectedPlatforms.map((p) => CHARACTER_LIMITS[p]));
  };

  const characterLimit = getCharacterLimit();
  const isOverLimit = characterLimit !== null && content.length > characterLimit;

  const handleSubmit = async (isDraft: boolean) => {
    if (!date || selectedPlatforms.length === 0 || !content.trim()) return;

    setIsSubmitting(true);
    await new Promise((r) => setTimeout(r, 1000));

    onSchedule({
      platforms: selectedPlatforms,
      content,
      scheduledDate: date,
      scheduledTime: time,
      campaign: campaign || undefined,
      tags,
    });

    // Reset form
    setSelectedPlatforms([]);
    setContent("");
    setDate(new Date());
    setTime("09:00");
    setCampaign("");
    setTags([]);
    setIsSubmitting(false);
    onOpenChange(false);
  };

  const handleReset = () => {
    setSelectedPlatforms([]);
    setContent("");
    setDate(new Date());
    setTime("09:00");
    setCampaign("");
    setTags([]);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Schedule Post</DialogTitle>
          <DialogDescription>
            Create and schedule a post across multiple platforms
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Platform Selection */}
          <div className="space-y-2">
            <Label>Platforms *</Label>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(PLATFORM_CONFIG) as SocialPlatform[]).map((platform) => {
                const config = PLATFORM_CONFIG[platform];
                const isSelected = selectedPlatforms.includes(platform);
                return (
                  <Button
                    key={platform}
                    type="button"
                    variant={isSelected ? "default" : "outline"}
                    size="sm"
                    onClick={() => togglePlatform(platform)}
                    className="gap-2"
                  >
                    <span>{config.icon}</span>
                    {config.label}
                  </Button>
                );
              })}
            </div>
          </div>

          {/* Content */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="content">Content *</Label>
              {characterLimit !== null && (
                <span
                  className={cn(
                    "text-xs tabular-nums",
                    isOverLimit ? "text-destructive" : "text-muted-foreground"
                  )}
                >
                  {content.length}/{characterLimit}
                </span>
              )}
            </div>
            <Textarea
              id="content"
              placeholder="Write your post content..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={5}
              className={cn(isOverLimit && "border-destructive")}
            />
            {isOverLimit && (
              <p className="text-xs text-destructive">
                Content exceeds character limit for selected platform(s)
              </p>
            )}
          </div>

          {/* Media Upload */}
          <div className="space-y-2">
            <Label>Media (Optional)</Label>
            <div className="flex gap-2">
              <Button type="button" variant="outline" size="sm">
                <Image className="w-4 h-4 mr-2" />
                Add Image
              </Button>
              <Button type="button" variant="outline" size="sm">
                <Video className="w-4 h-4 mr-2" />
                Add Video
              </Button>
            </div>
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Date *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !date && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label htmlFor="time">Time *</Label>
              <Input
                id="time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
            </div>
          </div>

          {/* Campaign */}
          <div className="space-y-2">
            <Label>Campaign (Optional)</Label>
            <Select value={campaign} onValueChange={setCampaign}>
              <SelectTrigger>
                <SelectValue placeholder="Select a campaign" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">No campaign</SelectItem>
                {campaigns.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <Label>Tags</Label>
            <div className="flex flex-wrap gap-2">
              {suggestedTags.map((tag) => (
                <Button
                  key={tag}
                  type="button"
                  variant={tags.includes(tag) ? "default" : "outline"}
                  size="sm"
                  onClick={() => toggleTag(tag)}
                >
                  #{tag}
                </Button>
              ))}
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="gap-1">
                    #{tag}
                    <X
                      className="w-3 h-3 cursor-pointer"
                      onClick={() => toggleTag(tag)}
                    />
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Preview */}
          {selectedPlatforms.length > 0 && content && (
            <div className="space-y-2">
              <Label>Preview</Label>
              <div className="grid grid-cols-2 gap-3">
                {selectedPlatforms.map((platform) => {
                  const config = PLATFORM_CONFIG[platform];
                  return (
                    <div
                      key={platform}
                      className={cn(
                        "p-3 rounded-lg border",
                        config.bgColor
                      )}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <span>{config.icon}</span>
                        <span className="text-xs font-medium">{config.label}</span>
                      </div>
                      <p className="text-xs text-foreground/80 line-clamp-3">
                        {content}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={handleReset}>
            Reset
          </Button>
          <Button
            variant="secondary"
            onClick={() => handleSubmit(true)}
            disabled={isSubmitting || selectedPlatforms.length === 0 || !content.trim()}
          >
            Save as Draft
          </Button>
          <Button
            onClick={() => handleSubmit(false)}
            disabled={isSubmitting || selectedPlatforms.length === 0 || !content.trim() || !date || isOverLimit}
          >
            {isSubmitting ? "Scheduling..." : "Schedule"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
