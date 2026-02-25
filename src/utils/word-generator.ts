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
                // Bullet points
                children.push(
                    new Paragraph({
                        text: line.replace(/^[-*]\s*/, ""),
                        bullet: { level: 0 },
                        spacing: { after: 80 },
                    })
                );
            } else if (/^\d+\.\s/.test(line)) {
                // Numbered list
                children.push(
                    new Paragraph({
                        text: line.replace(/^\d+\.\s*/, ""),
                        bullet: { level: 0 },
                        spacing: { after: 80 },
                    })
                );
            } else if (line.startsWith("**") && line.endsWith("**")) {
                // Bold paragraph (e.g., **Key insight**)
                children.push(
                    new Paragraph({
                        children: [new TextRun({ text: line.replace(/\*\*/g, ""), bold: true })],
                        spacing: { after: 100 },
                    })
                );
            } else {
                // Regular paragraph — strip inline markdown bold (**text**)
                const runs: TextRun[] = [];
                const parts = line.split(/(\*\*[^*]+\*\*)/g);
                for (const part of parts) {
                    if (part.startsWith("**") && part.endsWith("**")) {
                        runs.push(new TextRun({ text: part.replace(/\*\*/g, ""), bold: true }));
                    } else {
                        runs.push(new TextRun({ text: part }));
                    }
                }
                children.push(
                    new Paragraph({ children: runs, spacing: { after: 100 } })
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
