import {
    Document,
    Packer,
    Paragraph,
    TextRun,
    HeadingLevel,
    AlignmentType,
    PageBreak,
} from "docx";
import { saveAs } from "file-saver";
import { ReportContent } from "@/services/report.service";

/**
 * Generates a Word document from AI-analyzed report content
 */
export async function generateWordDocument(content: ReportContent): Promise<Blob> {
    const children: any[] = [];

    // ── Title Page ──────────────────────────────────────────────────────────
    children.push(
        new Paragraph({
            text: content.title,
            heading: HeadingLevel.TITLE,
            alignment: AlignmentType.CENTER,
        }),
        new Paragraph({
            text: content.subtitle,
            alignment: AlignmentType.CENTER,
            spacing: { before: 200 },
        }),
        new Paragraph({
            text: `Generated on ${new Date().toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })}`,
            alignment: AlignmentType.CENTER,
            spacing: { before: 100 },
        }),
        new Paragraph({
            children: [new PageBreak()],
        })
    );

    /**
     * Helper to parse text with markdown-style bolding (**text**) into TextRuns
     */
    function parseTextToRuns(text: string): TextRun[] {
        const runs: TextRun[] = [];
        // Split by markdown bold pattern, keeping the delimiters in the result
        const parts = text.split(/(\*\*[^*]+\*\*)/g);
        for (const part of parts) {
            if (part.startsWith("**") && part.endsWith("**")) {
                // Apply bold and strip all accidental double stars
                runs.push(new TextRun({
                    text: part.replace(/\*\*/g, ""),
                    bold: true
                }));
            } else {
                // Strip all accidental double stars from regular text
                const cleaned = part.replace(/\*\*/g, "");
                if (cleaned) {
                    runs.push(new TextRun({ text: cleaned }));
                }
            }
        }
        return runs;
    }

    // ── Campaign Sections ────────────────────────────────────────────────────
    for (const campaign of content.campaigns) {
        // Section Heading
        children.push(
            new Paragraph({
                text: campaign.campaign_name,
                heading: HeadingLevel.HEADING_1,
                spacing: { before: 400, after: 200 },
            }),
            new Paragraph({
                children: [
                    new TextRun({ text: `Campaign ID: `, bold: true }),
                    new TextRun({ text: campaign.campaign_id }),
                ],
                spacing: { after: 200 },
            })
        );

        // Split analysis into paragraphs
        const paragraphs = campaign.analysis
            .split(/\n+/)
            .map(line => line.trim())
            .filter(Boolean);

        for (const line of paragraphs) {
            // Detect Markdown headings (## or ###)
            if (line.startsWith("### ")) {
                children.push(
                    new Paragraph({
                        text: line.replace(/^###\s*/, ""),
                        heading: HeadingLevel.HEADING_3,
                        spacing: { before: 200, after: 100 },
                    })
                );
            } else if (line.startsWith("## ")) {
                children.push(
                    new Paragraph({
                        text: line.replace(/^##\s*/, ""),
                        heading: HeadingLevel.HEADING_2,
                        spacing: { before: 300, after: 150 },
                    })
                );
            } else if (line.startsWith("# ")) {
                children.push(
                    new Paragraph({
                        text: line.replace(/^#\s*/, ""),
                        heading: HeadingLevel.HEADING_1,
                        spacing: { before: 400, after: 200 },
                    })
                );
            } else if (line.startsWith("- ") || line.startsWith("* ")) {
                // Bullet points - now supporting bold text inside
                const bulletText = line.replace(/^[-*]\s*/, "");
                children.push(
                    new Paragraph({
                        children: parseTextToRuns(bulletText),
                        bullet: { level: 0 },
                        spacing: { after: 80 },
                    })
                );
            } else if (/^\d+\.\s/.test(line)) {
                // Numbered list - now supporting bold text inside
                const listText = line.replace(/^\d+\.\s*/, "");
                children.push(
                    new Paragraph({
                        children: parseTextToRuns(listText),
                        bullet: { level: 0 },
                        spacing: { after: 80 },
                    })
                );
            } else {
                // Regular paragraph
                children.push(
                    new Paragraph({
                        children: parseTextToRuns(line),
                        spacing: { after: 100 }
                    })
                );
            }
        }

        // Page break between campaigns
        children.push(new Paragraph({ children: [new PageBreak()] }));
    }

    const doc = new Document({
        sections: [{ properties: {}, children }],
    });

    return await Packer.toBlob(doc);
}

/**
 * Triggers browser download of a Blob
 */
export async function downloadDocument(blob: Blob, fileName: string) {
    saveAs(blob, fileName);
}
