"""Convert internship report Markdown to professional PDF using WeasyPrint."""
import markdown
from weasyprint import HTML

# Read the markdown file
with open("internship_report.md", "r", encoding="utf-8") as f:
    md_content = f.read()

# Convert markdown to HTML
html_body = markdown.markdown(
    md_content,
    extensions=["tables", "fenced_code", "codehilite", "toc", "nl2br"],
)

# Professional CSS styling
css = """
@page {
    size: A4;
    margin: 2.5cm 2cm 2.5cm 2cm;
    @top-center {
        content: "AI-Powered Resume Screening and Job Recommendation System";
        font-size: 8pt;
        color: #666;
        border-bottom: 0.5pt solid #ccc;
        padding-bottom: 5pt;
    }
    @bottom-center {
        content: "Page " counter(page) " of " counter(pages);
        font-size: 8pt;
        color: #666;
    }
    @bottom-right {
        content: "Yashonaath | AIML-A6/April-9500";
        font-size: 7pt;
        color: #888;
    }
}

@page :first {
    @top-center { content: none; }
    @bottom-center { content: none; }
    @bottom-right { content: none; }
}

body {
    font-family: 'DejaVu Sans', 'Noto Sans', Arial, Helvetica, sans-serif;
    font-size: 11pt;
    line-height: 1.6;
    color: #1a1a1a;
    text-align: justify;
}

h1 {
    font-size: 22pt;
    color: #1a237e;
    border-bottom: 3px solid #1a237e;
    padding-bottom: 8px;
    margin-top: 30px;
    margin-bottom: 15px;
    page-break-after: avoid;
}

h2 {
    font-size: 16pt;
    color: #283593;
    border-bottom: 1.5px solid #c5cae9;
    padding-bottom: 5px;
    margin-top: 25px;
    margin-bottom: 12px;
    page-break-after: avoid;
}

h3 {
    font-size: 13pt;
    color: #3949ab;
    margin-top: 18px;
    margin-bottom: 8px;
    page-break-after: avoid;
}

h4 {
    font-size: 11.5pt;
    color: #5c6bc0;
    margin-top: 12px;
    margin-bottom: 6px;
}

p {
    margin-bottom: 8px;
    orphans: 3;
    widows: 3;
}

table {
    width: 100%;
    border-collapse: collapse;
    margin: 12px 0;
    font-size: 9.5pt;
    page-break-inside: avoid;
}

th {
    background-color: #1a237e;
    color: white;
    padding: 8px 10px;
    text-align: left;
    font-weight: bold;
}

td {
    padding: 6px 10px;
    border: 1px solid #e0e0e0;
}

tr:nth-child(even) {
    background-color: #f5f5f5;
}

tr:nth-child(odd) {
    background-color: #ffffff;
}

code {
    background-color: #f5f5f5;
    padding: 2px 5px;
    border-radius: 3px;
    font-family: 'DejaVu Sans Mono', 'Courier New', monospace;
    font-size: 9pt;
    color: #c62828;
}

pre {
    background-color: #263238;
    color: #eceff1;
    padding: 15px;
    border-radius: 5px;
    font-size: 8.5pt;
    line-height: 1.4;
    overflow-x: auto;
    page-break-inside: avoid;
    margin: 12px 0;
    border-left: 4px solid #1a237e;
}

pre code {
    background-color: transparent;
    color: #eceff1;
    padding: 0;
    font-size: 8.5pt;
}

blockquote {
    border-left: 4px solid #1a237e;
    margin: 12px 0;
    padding: 10px 15px;
    background-color: #e8eaf6;
    font-style: italic;
    color: #37474f;
}

ul, ol {
    margin-bottom: 10px;
    padding-left: 25px;
}

li {
    margin-bottom: 4px;
}

strong {
    color: #1a237e;
}

hr {
    border: none;
    border-top: 2px solid #c5cae9;
    margin: 20px 0;
}

/* Cover page styling */
h1:first-of-type {
    text-align: center;
    font-size: 26pt;
    margin-top: 100px;
    border-bottom: none;
    color: #0d47a1;
}
"""

# Wrap in full HTML document
full_html = f"""<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <style>{css}</style>
</head>
<body>
{html_body}
</body>
</html>
"""

# Generate PDF
HTML(string=full_html).write_pdf("Internship_Report_Yashonaath_AIML.pdf")
print("PDF generated successfully: Internship_Report_Yashonaath_AIML.pdf")
