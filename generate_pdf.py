"""Generate professional PDF from internship report markdown using ReportLab."""
import re
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm, mm
from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY, TA_LEFT
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
    PageBreak, Preformatted, ListFlowable, ListItem, KeepTogether
)
from reportlab.platypus.frames import Frame
from reportlab.platypus.doctemplate import PageTemplate
from reportlab.lib.fonts import addMapping
from io import BytesIO
import os


def create_styles():
    styles = getSampleStyleSheet()
    
    styles.add(ParagraphStyle(
        'CoverTitle', parent=styles['Title'],
        fontSize=24, textColor=colors.HexColor('#0d47a1'),
        alignment=TA_CENTER, spaceAfter=20, spaceBefore=50,
        leading=30
    ))
    
    styles.add(ParagraphStyle(
        'CoverSubtitle', parent=styles['Normal'],
        fontSize=14, textColor=colors.HexColor('#1a237e'),
        alignment=TA_CENTER, spaceAfter=12, leading=20
    ))
    
    styles.add(ParagraphStyle(
        'ChapterTitle', parent=styles['Heading1'],
        fontSize=18, textColor=colors.HexColor('#1a237e'),
        spaceBefore=20, spaceAfter=12, leading=22,
        borderWidth=0, borderColor=colors.HexColor('#1a237e'),
    ))
    
    styles.add(ParagraphStyle(
        'SectionTitle', parent=styles['Heading2'],
        fontSize=14, textColor=colors.HexColor('#283593'),
        spaceBefore=16, spaceAfter=8, leading=18,
    ))
    
    styles.add(ParagraphStyle(
        'SubSection', parent=styles['Heading3'],
        fontSize=12, textColor=colors.HexColor('#3949ab'),
        spaceBefore=12, spaceAfter=6, leading=15,
    ))
    
    styles.add(ParagraphStyle(
        'BodyJustified', parent=styles['Normal'],
        fontSize=10, alignment=TA_JUSTIFY,
        spaceBefore=4, spaceAfter=6, leading=14,
    ))
    
    styles.add(ParagraphStyle(
        'CodeBlock', parent=styles['Code'],
        fontSize=7.5, leading=10,
        backColor=colors.HexColor('#f5f5f5'),
        borderColor=colors.HexColor('#1a237e'),
        borderWidth=1, borderPadding=8,
        leftIndent=10, rightIndent=10,
        spaceBefore=8, spaceAfter=8,
    ))
    
    styles.add(ParagraphStyle(
        'TableHeader', parent=styles['Normal'],
        fontSize=9, textColor=colors.white,
        alignment=TA_LEFT,
    ))
    
    styles.add(ParagraphStyle(
        'BulletItem', parent=styles['Normal'],
        fontSize=10, leftIndent=20, spaceBefore=2, spaceAfter=2, leading=13,
    ))
    
    return styles


def header_footer(canvas, doc):
    canvas.saveState()
    # Header
    canvas.setFont('Helvetica', 7)
    canvas.setFillColor(colors.HexColor('#666666'))
    canvas.drawCentredString(A4[0]/2, A4[1] - 1.2*cm,
        "AI-Powered Resume Screening and Job Recommendation System | Internship Report")
    canvas.setStrokeColor(colors.HexColor('#cccccc'))
    canvas.line(2*cm, A4[1] - 1.4*cm, A4[0] - 2*cm, A4[1] - 1.4*cm)
    
    # Footer
    canvas.setFont('Helvetica', 8)
    canvas.drawCentredString(A4[0]/2, 1.2*cm,
        f"Page {doc.page}")
    canvas.drawString(A4[0] - 5*cm, 1.2*cm, "Yashonaath | AIML-A6/April-9500")
    canvas.restoreState()


def first_page(canvas, doc):
    """No header/footer on first page."""
    pass


def build_pdf():
    filename = "Internship_Report_Yashonaath_AIML.pdf"
    doc = SimpleDocTemplate(
        filename, pagesize=A4,
        leftMargin=2*cm, rightMargin=2*cm,
        topMargin=2.5*cm, bottomMargin=2.5*cm,
        title="Internship Report - AI Resume Screening",
        author="Yashonaath"
    )
    
    styles = create_styles()
    story = []
    
    # ============= COVER PAGE =============
    story.append(Spacer(1, 3*cm))
    story.append(Paragraph("INTERNSHIP PROJECT REPORT", styles['CoverTitle']))
    story.append(Spacer(1, 0.5*cm))
    story.append(Paragraph(
        "<b>AI-Powered Resume Screening and Job Recommendation System<br/>"
        "using NLP and Machine Learning</b>",
        styles['CoverSubtitle']))
    story.append(Spacer(1, 2*cm))
    story.append(Paragraph(
        "Submitted in partial fulfillment of the requirements for the degree of<br/>"
        "<b>Bachelor of Technology in Artificial Intelligence and Machine Learning</b>",
        ParagraphStyle('centered', parent=styles['Normal'], alignment=TA_CENTER, fontSize=11, leading=16)))
    story.append(Spacer(1, 1.5*cm))
    
    # Student details table
    student_data = [
        ['Field', 'Details'],
        ['Name', 'Yashonaath'],
        ['Roll Number', 'AIML-A6/April-9500'],
        ['Department', 'Artificial Intelligence and Machine Learning'],
        ['Duration', 'January 2025 – May 2025'],
        ['Academic Year', '2024–2025'],
    ]
    t = Table(student_data, colWidths=[4*cm, 8*cm])
    t.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1a237e')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#e0e0e0')),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#f5f5f5')]),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('PADDING', (0, 0), (-1, -1), 8),
    ]))
    story.append(t)
    story.append(PageBreak())
    
    # ============= CERTIFICATE =============
    story.append(Paragraph("INTERNSHIP COMPLETION CERTIFICATE", styles['ChapterTitle']))
    story.append(Spacer(1, 0.5*cm))
    story.append(Paragraph(
        'This is to certify that <b>Yashonaath</b> (Roll No: AIML-A6/April-9500), '
        'a student of the Department of Artificial Intelligence and Machine Learning, '
        'has successfully completed the internship project titled:',
        styles['BodyJustified']))
    story.append(Spacer(1, 0.3*cm))
    story.append(Paragraph(
        '<i>"AI-Powered Resume Screening and Job Recommendation System using NLP and Machine Learning"</i>',
        ParagraphStyle('quote', parent=styles['Normal'], fontSize=11, alignment=TA_CENTER,
                       textColor=colors.HexColor('#1a237e'), leading=15)))
    story.append(Spacer(1, 0.3*cm))
    story.append(Paragraph(
        'during the period of <b>January 2025 to May 2025</b>. The student demonstrated '
        'excellent technical proficiency in Natural Language Processing, Machine Learning, '
        'full-stack web development, and system design throughout the internship.',
        styles['BodyJustified']))
    story.append(Spacer(1, 2*cm))
    
    sig_data = [
        ['Internal Guide', 'Head of Department'],
        ['Signature: _____________', 'Signature: _____________'],
        ['Date: _____________', 'Date: _____________'],
    ]
    sig_table = Table(sig_data, colWidths=[7*cm, 7*cm])
    sig_table.setStyle(TableStyle([
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('PADDING', (0, 0), (-1, -1), 10),
    ]))
    story.append(sig_table)
    story.append(PageBreak())
    
    # ============= DECLARATION =============
    story.append(Paragraph("DECLARATION", styles['ChapterTitle']))
    story.append(Spacer(1, 0.3*cm))
    story.append(Paragraph(
        'I, <b>Yashonaath</b> (Roll No: AIML-A6/April-9500), hereby declare that the internship '
        'project report entitled <b>"AI-Powered Resume Screening and Job Recommendation System '
        'using NLP and Machine Learning"</b> submitted to the Department of Artificial Intelligence '
        'and Machine Learning is a bonafide record of work carried out by me during my internship '
        'period from January 2025 to May 2025.',
        styles['BodyJustified']))
    story.append(Spacer(1, 0.3*cm))
    story.append(Paragraph('I further declare that:', styles['BodyJustified']))
    items = [
        'This work has not been submitted to any other university or institution for the award of any degree or diploma.',
        'The project work is original and has been developed independently under the guidance of my internal guide.',
        'All references and sources of information have been duly acknowledged.',
    ]
    for i, item in enumerate(items, 1):
        story.append(Paragraph(f'{i}. {item}', styles['BulletItem']))
    story.append(Spacer(1, 2*cm))
    story.append(Paragraph('<b>Yashonaath</b><br/>AIML-A6/April-9500<br/>Date: May 2025',
                           ParagraphStyle('sig', parent=styles['Normal'], fontSize=10, alignment=TA_LEFT)))
    story.append(PageBreak())
    
    # ============= ACKNOWLEDGEMENT =============
    story.append(Paragraph("ACKNOWLEDGEMENT", styles['ChapterTitle']))
    story.append(Spacer(1, 0.3*cm))
    story.append(Paragraph(
        'I would like to express my sincere gratitude to all those who contributed to '
        'the successful completion of this internship project.',
        styles['BodyJustified']))
    story.append(Paragraph(
        'First and foremost, I am deeply grateful to my Internal Guide for their invaluable '
        'guidance, continuous encouragement, and constructive feedback throughout this project. '
        'Their expertise in AI/ML systems was instrumental in shaping this project.',
        styles['BodyJustified']))
    story.append(Paragraph(
        'I extend my heartfelt thanks to the Head of the Department of AIML for providing '
        'the necessary infrastructure, resources, and academic environment.',
        styles['BodyJustified']))
    story.append(Paragraph(
        'I wish to acknowledge the open-source community, particularly the developers of '
        'FastAPI, scikit-learn, spaCy, NLTK, Next.js, and the sentence-transformers library, '
        'whose tools and frameworks formed the technological backbone of this project.',
        styles['BodyJustified']))
    story.append(Paragraph(
        'Finally, I am indebted to my family for their unwavering support and encouragement.',
        styles['BodyJustified']))
    story.append(Spacer(1, 1*cm))
    story.append(Paragraph('<b>Yashonaath</b><br/>AIML-A6/April-9500',
                           ParagraphStyle('sig', parent=styles['Normal'], fontSize=10)))
    story.append(PageBreak())
    
    # ============= ABSTRACT =============
    story.append(Paragraph("ABSTRACT", styles['ChapterTitle']))
    story.append(Spacer(1, 0.3*cm))
    story.append(Paragraph(
        'The recruitment industry processes millions of resumes annually, with human recruiters '
        'spending an average of 6-7 seconds per resume during initial screening. This internship '
        'project addresses these challenges by developing an <b>AI-Powered Resume Screening and '
        'Job Recommendation System</b> that leverages Natural Language Processing (NLP) and '
        'Machine Learning (ML) techniques to automate and optimize the talent acquisition pipeline.',
        styles['BodyJustified']))
    story.append(Paragraph(
        'The system comprises two integrated subsystems: (1) a <b>Resume Screening Engine</b> that '
        'parses, analyzes, and scores resumes against job descriptions using a multi-dimensional '
        'ATS scoring model, and (2) a <b>Job Recommendation Engine</b> that matches candidate '
        'profiles with available positions using semantic similarity, TF-IDF vectorization, and '
        'cosine similarity metrics.',
        styles['BodyJustified']))
    story.append(Paragraph(
        'The NLP pipeline incorporates spaCy for Named Entity Recognition (NER), NLTK for text '
        'preprocessing, and scikit-learn for TF-IDF vectorization. The ATS scoring model evaluates '
        'resumes across five weighted dimensions: <b>Skill Match (40%), Semantic Similarity (25%), '
        'Keyword Coverage (15%), Experience Match (10%), and Education Match (10%)</b>.',
        styles['BodyJustified']))
    story.append(Paragraph(
        'The full-stack implementation uses <b>FastAPI</b> (Python) for the backend, '
        '<b>SQLAlchemy</b> for database operations, <b>Next.js 14</b> with TypeScript and '
        'Tailwind CSS for the frontend, and <b>Docker</b> for deployment.',
        styles['BodyJustified']))
    story.append(Spacer(1, 0.5*cm))
    story.append(Paragraph(
        '<b>Keywords:</b> Natural Language Processing, Machine Learning, Resume Screening, '
        'Job Recommendation, TF-IDF, Cosine Similarity, ATS Scoring, NER, FastAPI, Next.js',
        ParagraphStyle('kw', parent=styles['Normal'], fontSize=9, textColor=colors.HexColor('#555'))))
    story.append(PageBreak())
    
    # Now parse the rest from the markdown file
    with open("internship_report.md", "r", encoding="utf-8") as f:
        md_content = f.read()
    
    # Split by chapters and process
    sections = md_content.split('\n## ')
    
    # Skip the first few sections (already handled as cover, cert, declaration, etc.)
    # Start from TABLE OF CONTENTS onwards
    skip_sections = ['AI-Powered Resume Screening', 'INTERNSHIP COMPLETION', 
                     'DECLARATION', 'ACKNOWLEDGEMENT', 'ABSTRACT']
    
    for section in sections:
        if not section.strip():
            continue
        
        # Check if this section was already handled
        first_line = section.split('\n')[0].strip()
        skip = False
        for s in skip_sections:
            if s in first_line:
                skip = True
                break
        if skip:
            continue
        
        # Process section
        lines = section.split('\n')
        title = lines[0].strip().replace('#', '').strip()
        
        # Add chapter title
        story.append(Paragraph(title, styles['ChapterTitle']))
        
        i = 1
        while i < len(lines):
            line = lines[i]
            
            # Skip page break markers
            if '\\newpage' in line or line.strip() == '---':
                i += 1
                continue
            
            # H3 headers
            if line.startswith('### '):
                story.append(Paragraph(line[4:].strip(), styles['SectionTitle']))
                i += 1
                continue
            
            # H4 headers
            if line.startswith('#### '):
                story.append(Paragraph(line[5:].strip(), styles['SubSection']))
                i += 1
                continue
            
            # Code blocks
            if line.strip().startswith('```'):
                code_lines = []
                i += 1
                while i < len(lines) and not lines[i].strip().startswith('```'):
                    code_lines.append(lines[i])
                    i += 1
                i += 1  # skip closing ```
                code_text = '\n'.join(code_lines)
                if code_text.strip():
                    # Truncate long code blocks
                    if len(code_text) > 2000:
                        code_text = code_text[:2000] + '\n... (truncated)'
                    try:
                        story.append(Preformatted(code_text, styles['CodeBlock']))
                    except:
                        story.append(Paragraph(f'<pre>{code_text[:500]}</pre>', styles['BodyJustified']))
                continue
            
            # Tables
            if '|' in line and i + 1 < len(lines) and '---' in lines[i+1] if i+1 < len(lines) else False:
                table_lines = []
                while i < len(lines) and '|' in lines[i]:
                    if '---' not in lines[i]:
                        cells = [c.strip() for c in lines[i].split('|')[1:-1]]
                        if cells:
                            table_lines.append(cells)
                    i += 1
                
                if table_lines:
                    # Determine column widths
                    num_cols = len(table_lines[0]) if table_lines else 0
                    if num_cols > 0:
                        available = 17*cm
                        col_width = available / num_cols
                        col_widths = [col_width] * num_cols
                        
                        # Create table with wrapped text
                        table_data = []
                        for row in table_lines:
                            # Pad rows to match column count
                            while len(row) < num_cols:
                                row.append('')
                            table_data.append(row[:num_cols])
                        
                        try:
                            t = Table(table_data, colWidths=col_widths, repeatRows=1)
                            t.setStyle(TableStyle([
                                ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1a237e')),
                                ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
                                ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                                ('FONTSIZE', (0, 0), (-1, -1), 8),
                                ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#e0e0e0')),
                                ('ROWBACKGROUNDS', (0, 1), (-1, -1), 
                                 [colors.white, colors.HexColor('#f8f9fa')]),
                                ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
                                ('VALIGN', (0, 0), (-1, -1), 'TOP'),
                                ('PADDING', (0, 0), (-1, -1), 5),
                                ('WORDWRAP', (0, 0), (-1, -1), True),
                            ]))
                            story.append(Spacer(1, 0.3*cm))
                            story.append(t)
                            story.append(Spacer(1, 0.3*cm))
                        except Exception as e:
                            pass
                continue
            
            # Regular paragraphs
            if line.strip():
                # Handle bold
                text = line.strip()
                # Escape XML special chars first (but not in our tags)
                text = text.replace('&', '&amp;')
                text = text.replace('<', '&lt;').replace('>', '&gt;')
                # Now apply markdown formatting
                text = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', text)
                text = re.sub(r'\*(.+?)\*', r'<i>\1</i>', text)
                # Remove backtick code (just make bold instead of font tag to avoid nesting issues)
                text = re.sub(r'`(.+?)`', r'<b>\1</b>', text)
                
                # Bullet points
                try:
                    if text.startswith('- ') or text.startswith('* '):
                        story.append(Paragraph(f'• {text[2:]}', styles['BulletItem']))
                    elif re.match(r'^\d+\.', text):
                        story.append(Paragraph(text, styles['BulletItem']))
                    else:
                        story.append(Paragraph(text, styles['BodyJustified']))
                except Exception:
                    # If paragraph fails, add as plain text
                    clean = re.sub(r'<[^>]+>', '', text)
                    story.append(Paragraph(clean, styles['BodyJustified']))
            
            i += 1
        
        # Add page break between major sections
        if any(keyword in title for keyword in ['CHAPTER', 'APPENDIX']):
            story.append(PageBreak())
    
    # Build with page templates
    doc.build(story, onFirstPage=first_page, onLaterPages=header_footer)
    print(f"PDF generated successfully: {filename}")
    print(f"File size: {os.path.getsize(filename) / 1024:.0f} KB")


if __name__ == "__main__":
    build_pdf()
