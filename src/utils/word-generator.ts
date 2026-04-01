import {
    Document,
    Packer,
    Paragraph,
    TextRun,
    HeadingLevel,
    AlignmentType,
    PageBreak,
    Table,
    TableRow,
    TableCell,
    BorderStyle,
    WidthType,
    VerticalAlign,
} from "docx";
import { saveAs } from "file-saver";
import { ReportContent } from "@/services/report.service";

const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(val);
};

const formatNumber = (val: number) => {
    return new Intl.NumberFormat('en-IN').format(val);
};

const formatMetricName = (name: string) => {
    const shortMetrics = ["ctr", "cpc", "cpa", "roas", "cpm", "cac", "cplr", "aoe", "aov"];
    if (shortMetrics.includes(name.toLowerCase())) return name.toUpperCase();
    return name.split("_").map((s: string) => s.charAt(0).toUpperCase() + s.slice(1)).join(" ");
};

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
            spacing: { before: 1000 },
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
        const parts = text.split(/(\*\*[^*]+\*\*)/g);
        for (const part of parts) {
            if (part.startsWith("**") && part.endsWith("**")) {
                runs.push(new TextRun({
                    text: part.replace(/\*\*/g, ""),
                    bold: true
                }));
            } else {
                const cleaned = part.replace(/\*\*/g, "");
                if (cleaned) {
                    runs.push(new TextRun({ text: cleaned }));
                }
            }
        }
        return runs;
    }

    // ── Summary Metrics ──────────────────────────────────────────────────────
    if (content.summaryMetrics) {
        children.push(
            new Paragraph({
                text: "Executive Performance Summary",
                heading: HeadingLevel.HEADING_1,
                spacing: { before: 400, after: 200 },
            }),
            new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                rows: [
                    new TableRow({
                        children: [
                            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Metric", bold: true })] })] }),
                            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Consolidated Value", bold: true })] })] }),
                        ],
                    }),
                    new TableRow({
                        children: [
                            new TableCell({ children: [new Paragraph({ text: "Total Spend" })] }),
                            new TableCell({ children: [new Paragraph({ text: formatCurrency(content.summaryMetrics.total_spend || 0) })] }),
                        ],
                    }),
                    new TableRow({
                        children: [
                            new TableCell({ children: [new Paragraph({ text: "Total Leads" })] }),
                            new TableCell({ children: [new Paragraph({ text: formatNumber(content.summaryMetrics.total_leads || 0) })] }),
                        ],
                    }),
                    new TableRow({
                        children: [
                            new TableCell({ children: [new Paragraph({ text: "Avg CAC" })] }),
                            new TableCell({ children: [new Paragraph({ text: formatCurrency(content.summaryMetrics.cac || 0) })] }),
                        ],
                    }),
                ],
            }),
            new Paragraph({ text: "", spacing: { after: 400 } })
        );
    }

    // ── Campaign Sections ────────────────────────────────────────────────────
    for (const campaign of content.campaigns) {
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
                    new TextRun({ text: ` | Platform: `, bold: true }),
                    new TextRun({ text: campaign.source_type || "N/A" }),
                ],
                spacing: { after: 200 },
            })
        );

        // Individual Campaign Metrics Table
        const campaignMetrics = campaign.metrics || {};
        const metricRows = Object.entries(campaignMetrics)
            .filter(([_, v]) => typeof v === 'number')
            .map(([k, v]) => {
                const name = formatMetricName(k);
                let value = String(v);
                if (k.includes("spend") || k.includes("cost") || ["cpc", "cac", "cpm", "aov", "aoe"].includes(k.toLowerCase())) {
                    value = formatCurrency(v as number);
                } else if (k.includes("rate") || k.toLowerCase() === "ctr") {
                    value = (v as number).toFixed(2) + "%";
                } else {
                    value = formatNumber(v as number);
                }

                return new TableRow({
                    children: [
                        new TableCell({ children: [new Paragraph({ text: name })] }),
                        new TableCell({ children: [new Paragraph({ text: value })] }),
                    ]
                });
            });

        if (metricRows.length > 0) {
            children.push(
                new Paragraph({ text: "Performance Data", heading: HeadingLevel.HEADING_2, spacing: { before: 200, after: 100 } }),
                new Table({
                    width: { size: 100, type: WidthType.PERCENTAGE },
                    rows: [
                        new TableRow({
                            children: [
                                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Metric", bold: true })] })] }),
                                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Value", bold: true })] })] }),
                            ],
                        }),
                        ...metricRows
                    ],
                }),
                new Paragraph({ text: "", spacing: { after: 200 } })
            );
        }

        // Analysis
        children.push(new Paragraph({ text: "Strategic Analysis", heading: HeadingLevel.HEADING_2, spacing: { before: 200, after: 100 } }));
        const paragraphs = campaign.analysis.split(/\n+/).map(line => line.trim()).filter(Boolean);

        for (const line of paragraphs) {
            if (line.startsWith("### ")) {
                children.push(new Paragraph({ text: line.replace(/^###\s*/, ""), heading: HeadingLevel.HEADING_3, spacing: { before: 150, after: 80 } }));
            } else if (line.startsWith("## ")) {
                children.push(new Paragraph({ text: line.replace(/^##\s*/, ""), heading: HeadingLevel.HEADING_2, spacing: { before: 200, after: 100 } }));
            } else if (line.startsWith("- ") || line.startsWith("* ")) {
                children.push(new Paragraph({ children: parseTextToRuns(line.replace(/^[-*]\s*/, "")), bullet: { level: 0 }, spacing: { after: 60 } }));
            } else {
                children.push(new Paragraph({ children: parseTextToRuns(line), spacing: { after: 80 } }));
            }
        }

        // Graph Data Points
        if (campaign.graphs && campaign.graphs.length > 0) {
            children.push(new Paragraph({ text: "Data Visualization Points", heading: HeadingLevel.HEADING_2, spacing: { before: 300, after: 150 } }));
            for (const graph of campaign.graphs) {
                const name = formatMetricName(graph.metric);
                const xArr = graph.x || [];
                const yArr = graph.y || [];

                if (xArr.length > 0) {
                    children.push(
                        new Paragraph({
                            children: [new TextRun({ text: `${name} (${graph.type})`, bold: true })],
                            spacing: { before: 100 }
                        }),
                        new Paragraph({
                            children: [new TextRun({ text: `Timeline: ${xArr.join(", ")}`, size: 18 })],
                            spacing: { after: 50 }
                        }),
                        new Paragraph({
                            children: [new TextRun({ text: `Values: ${yArr.join(", ")}`, size: 18 })],
                            spacing: { after: 150 }
                        })
                    );
                }
            }
        }

        children.push(new Paragraph({ children: [new PageBreak()] }));
    }

    const doc = new Document({
        sections: [{ properties: { page: { margin: { top: 720, bottom: 720, left: 720, right: 720 } } }, children }],
    });

    return await Packer.toBlob(doc);
}

export async function downloadDocument(blob: Blob, fileName: string) {
    saveAs(blob, fileName);
}
