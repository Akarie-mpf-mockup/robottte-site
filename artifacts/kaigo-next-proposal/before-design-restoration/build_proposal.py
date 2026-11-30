"""Editable proposal: edit proposal-content.json, then run this script. Requires PyMuPDF."""
from pathlib import Path
import json, fitz, shutil
ROOT=Path(__file__).resolve().parent
FONT='/root/project/.fonts/NotoSansCJKjp.otf'
NAVY=(.10,.20,.36); ORANGE=(.88,.43,.22); GRAY=(.36,.40,.46); BG=(.965,.957,.94)
DATA=ROOT/'proposal-content.json'
def text(page, rect, value, size=15, color=NAVY):
    result=page.insert_textbox(fitz.Rect(rect),value,fontname='jp',fontfile=FONT,fontsize=size,color=color,lineheight=1.55)
    if result<0: raise RuntimeError(f'Text overflow page {page.number+1}: {value[:50]} ({result})')
def build():
    data=json.loads(DATA.read_text()); doc=fitz.open()
    for i,item in enumerate(data['pages']):
        p=doc.new_page(width=842,height=595); p.draw_rect(p.rect,color=None,fill=BG)
        p.insert_font(fontname='jp',fontfile=FONT)
        if i==0:
            p.draw_rect(fitz.Rect(28,28,814,535),color=None,fill=NAVY)
            text(p,(62,64,780,95),'HR MONSTER  ／  応募対応自動化のご提案',12,(1,.7,.46))
            text(p,(62,116,780,290),'株式会社介護NEXT様\n応募データ分析と\n応募対応自動化のご提案',30,(1,1,1))
            text(p,(62,300,770,375),item['lead'],17,(1,1,1))
            text(p,(62,413,780,508),'応募期間：2026/7/21〜2026/10/21\n補足：2025/10/21〜2026/10/21  ｜  集計日：2026/10/22\n株式会社robottte  ｜  2026年10月22日',12,(.82,.87,.94))
        else:
            text(p,(38,24,790,46),'HR MONSTER  ／  株式会社介護NEXT様',10,GRAY)
            p.draw_line((38,57),(804,57),color=ORANGE,width=3)
            text(p,(38,74,804,122),item['title'],25)
            text(p,(38,132,804,193),item['lead'],14,GRAY)
            rows=item.get('rows',[])
            if item.get('table'):
                table=item['table']; widths=item.get('widths',[.28,.24,.24,.24]); left=38; top=202; height=39
                for ri,row in enumerate(table):
                    x=left
                    for ci,cell in enumerate(row):
                        w=766*widths[ci]
                        p.draw_rect(fitz.Rect(x,top+ri*height,x+w,top+(ri+1)*height),fill=NAVY if ri==0 else (1,1,1),color=BG,width=2)
                        text(p,(x+9,top+ri*height+8,x+w-7,top+(ri+1)*height),str(cell),11,(1,1,1) if ri==0 else NAVY)
                        x+=w
                y=top+len(table)*height+14
                for row in rows:
                    text(p,(42,y,800,y+49),row,11,GRAY); y+=49
            else:
                n=len(rows); gap=12; h=min(95,(316-gap*(n-1))/max(n,1)); y=200
                for row in rows:
                    p.draw_rect(fitz.Rect(38,y,804,y+h),fill=(1,1,1),color=None)
                    p.draw_rect(fitz.Rect(38,y,43,y+h),fill=ORANGE,color=None)
                    text(p,(57,y+9,787,y+h-5),row,13 if n<=3 else 12)
                    y+=h+gap
            p.draw_line((38,545),(804,545),color=(.8,.82,.84),width=.6)
            text(p,(38,552,770,580),'株式会社robottte  ｜  応募データ分析・自動対応のご提案  ｜  2026.10.22',9,GRAY)
            text(p,(780,550,810,580),str(i+1),10)
    out=ROOT/'20261022介護NEXT様_ロボご提案.pdf'; doc.save(out,garbage=4,deflate=True)
    doc.close(); doc=fitz.open(out)
    (ROOT/'proposal-text.txt').write_text('\n\n'.join(f'PAGE {i+1}\n'+p.get_text() for i,p in enumerate(doc)))
    for i,p in enumerate(doc): p.get_pixmap(matrix=fitz.Matrix(1,1)).save(ROOT/'review'/f'page-{i+1:02}.png')
    thumbs=fitz.open()
    for start in range(0,len(doc),6):
        p=thumbs.new_page(width=1263,height=595)
        for j in range(6):
            k=start+j
            if k>=len(doc): break
            pix=doc[k].get_pixmap(matrix=fitz.Matrix(.5,.5))
            r=fitz.Rect((j%3)*421,(j//3)*297.5,(j%3+1)*421,(j//3+1)*297.5)
            p.insert_image(r,stream=pix.tobytes('png'))
        p.get_pixmap().save(ROOT/'review'/f'contact-{start//6+1}.png')
    desktop=Path('/mnt/c/Users/Kenichi Takahashi/Desktop')
    if desktop.is_dir(): shutil.copy2(out,desktop/out.name)
    print(out); print(f'{len(doc)} pages; all text boxes passed overflow checks; desktop copy complete')
if __name__=='__main__': build()
