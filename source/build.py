"""Rebuild the static portfolio from portfolio.json. Python standard library only."""
import html
import json
from pathlib import Path
root = Path(__file__).resolve().parent.parent
source = root / "source"
data = json.loads((source / "portfolio.json").read_text(encoding="utf-8"))
def esc(x): return html.escape(str(x), quote=True)
def chips(items):
    return '<div class="tags">' + ''.join(f'<span>{esc(x)}</span>' for x in items) + '</div>'
def metric_list(items):
    if not items: return ""
    return '<div class="project-metrics">' + ''.join(f'<div><strong>{esc(m["value"])}</strong><small>{esc(m["label"])}</small></div>' for m in items) + '</div>'
def visual(kind):
    variants={
        "incident": ('Retrieve','Cite','Evaluate'),"spark":('Capture','Transcribe','Respond'),
        "api":('Client','REST API','PostgreSQL'),"failover":('Gateway','Health','Recovery'),
        "cloud":('Terraform','AWS','Verify'),"monitor":('Measure','Threshold','Alert')
    }
    items = variants.get(kind, ("Input","Process","Output"))
    return '<div class="project-flow" aria-hidden="true">' + '<span class="flow-arrow">→</span>'.join(f'<span class="flow-node">{esc(x)}</span>' for x in items) + '</div>'
def project(p):
    featured = " featured" if p.get("featured") else ""
    cats = esc("|".join(p["filters"]))
    links = ''.join(f'<a class="text-link" href="{esc(l["url"])}">{esc(l["label"])} <span aria-hidden="true">↗</span></a>' for l in p["links"])
    if not links: links='<span class="micro">Local project · no public repository linked</span>'
    details = ''.join(f'<li>{esc(x)}</li>' for x in p["highlights"])
    limit = f'<p class="limit">{esc(p["limits"])}</p>' if p.get("limits") else ""
    return f'''<article class="project panel{featured}" id="{esc(p["id"])}" data-categories="{cats}">
    <div class="project-top"><span class="eyebrow">{esc(p["category"])}</span><span class="status"><i></i> {esc(p.get("status", "Implemented"))}</span></div>
    <div class="project-content"><div><h3>{esc(p["title"])}</h3><p>{esc(p["summary"])}</p>{metric_list(p["metrics"])}<ul>{details}</ul>{limit}</div><div class="project-visual {esc(p["visual"])}">{visual(p["visual"])}</div></div>
    {chips(p["tags"])}<div class="project-links">{links}</div></article>'''
def concept(p):
    return f'<article class="concept-card"><span class="micro">Design concept</span><h4>{esc(p["title"])}</h4><p>{esc(p["summary"])}</p>{chips(p["tags"])}</article>'
def skill(p):
    return f'<article class="skill-card panel"><h3>{esc(p["title"])}</h3><p>{esc(p["description"])}</p>{chips(p["tags"])}</article>'
def education(p):
    return f'<div class="education-row"><div><strong>{esc(p["degree"])}</strong><span>{esc(p["school"])}</span></div><span>{esc(p["year"])}</span></div>'
out=(source/"template.html").read_text(encoding="utf-8")
tokens={"PROJECTS":"".join(map(project,data["projects"])),"CONCEPTS":"".join(map(concept,data["concepts"])),"SKILLS":"".join(map(skill,data["skills"])),"EDUCATION":"".join(map(education,data["education"])),"RESUME":esc(data["resume"]),"EMAIL":esc(data["email"]),"PHONE":esc(data["phone"]),"GITHUB":esc(data["github"]),"LINKEDIN":esc(data["linkedin"]),"FULL_NAME":esc(data["fullName"])}
for key,value in tokens.items(): out=out.replace("{{"+key+"}}",value)
assert "{{" not in out
(root/"index.html").write_text(out,encoding="utf-8")
print(f"Built {len(data['projects'])} implemented projects, {len(data['concepts'])} concepts and {len(data['skills'])} skill groups.")
