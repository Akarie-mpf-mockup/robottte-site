"""Restore the source deck's visual language. Data: part1/part2 and proposal-content.json.
Run with python3. Original source PDF is never modified.
"""
from pathlib import Path
import json, math, shutil, fitz
R=Path(__file__).resolve().parent
FONT='/root/project/.fonts/NotoSansCJKjp.otf'
N=(.105,.16,.27); BLUE=(.18,.33,.57); ORANGE=(.92,.43,.20)
CREAM=(.955,.945,.925); PANEL=(.95,.94,.92); PALE=(.985,.91,.86)
GRAY=(.46,.49,.55); LIGHT=(.72,.75,.79); WHITE=(1,1,1); GREEN=(.18,.53,.37)
doc=fitz.open(); content=json.loads((R/'proposal-content.json').read_text())
checks=[]
def box(p,x,y,w,h,fill=PANEL,border=None,r=5):
    # Rounded corners match the source deck.
    s=p.new_shape(); k=.55228475; r=min(r,w/2,h/2)
    s.draw_line((x+r,y),(x+w-r,y));s.draw_bezier((x+w-r,y),(x+w-r+k*r,y),(x+w,y+r-k*r),(x+w,y+r))
    s.draw_line((x+w,y+r),(x+w,y+h-r));s.draw_bezier((x+w,y+h-r),(x+w,y+h-r+k*r),(x+w-r+k*r,y+h),(x+w-r,y+h))
    s.draw_line((x+w-r,y+h),(x+r,y+h));s.draw_bezier((x+r,y+h),(x+r-k*r,y+h),(x,y+h-r+k*r),(x,y+h-r))
    s.draw_line((x,y+h-r),(x,y+r));s.draw_bezier((x,y+r),(x,y+r-k*r),(x+r-k*r,y),(x+r,y))
    s.finish(color=border,fill=fill,width=.7,closePath=True);s.commit()
def t(p,x,y,w,h,s,size=10,color=N,bold=False,align=0):
    font='hebo' if bold and s.isascii() else 'jp'
    original=size
    while size>=6.5:
        sh=p.new_shape();v=sh.insert_textbox(fitz.Rect(x,y,x+w,y+h),str(s),fontname=font,fontfile=FONT if font=='jp' else None,fontsize=size,color=color,lineheight=1.32,align=align,render_mode=2 if (original>=17 or bold) else 0,border_width=.008,fill=color)
        if v>=0:
            sh.commit();checks.append({'page':p.number+1,'size':size,'requested':original,'text':str(s)[:48]});return
        size-=.25
    raise RuntimeError(f'Overflow p{p.number+1}: {s}')
def line(p,a,b,color=LIGHT,width=.6):p.draw_line(a,b,color=color,width=width)
def arrow(p,a,b,color=GRAY):
    line(p,a,b,color,1);dx=b[0]-a[0];dy=b[1]-a[1];d=math.hypot(dx,dy);ux=dx/d;uy=dy/d
    p.draw_polyline([(b[0]-5*ux+3*uy,b[1]-5*uy-3*ux),b,(b[0]-5*ux-3*uy,b[1]-5*uy+3*ux)],color=color,width=1)
def base(n,title,lead,foot=''):
    p=doc.new_page(width=841.92,height=594.96);p.insert_font(fontname='jp',fontfile=FONT);p.insert_font(fontname='num',fontbuffer=fitz.Font('hebo').buffer)
    p.draw_rect(p.rect,fill=CREAM,color=None);box(p,28,0,786,442,WHITE,r=12)
    t(p,65,39,22,17,f'{n-1:02}',9,ORANGE);t(p,87,29,690,29,title,18.5)
    line(p,(65,62),(777,62),BLUE,.8);t(p,65,74,712,28,lead,10.5)
    t(p,60,423,700,15,foot or '株式会社robottte ｜ 2026.10.22',6.5,GRAY);t(p,775,423,16,15,str(n),7,GRAY)
    return p
def metric(p,x,y,w,h,value,label,note='',accent=ORANGE):
    box(p,x,y,w,h);t(p,x+13,y+8,w-26,42,value,29,accent,bold=True)
    t(p,x+13,y+50,w-26,27,label,10)
    if note:t(p,x+13,y+h-29,w-26,26,note,7.8,GRAY)
def bar(p,x,y,w,label,value,maxv,right,color=BLUE,labelw=116):
    t(p,x,y-2,labelw-6,20,label,9);bx=x+labelw;bw=w-labelw-70
    box(p,bx,y,bw,14,(.91,.92,.94),r=2);box(p,bx,y,bw*value/maxv,14,color,r=2)
    t(p,bx+bw+8,y-2,65,20,right,8.5)
def smalltitle(p,x,y,w,s):t(p,x,y,w,21,s,10,BLUE)
def note(p,x,y,w,s,h=45):t(p,x,y,w,h,s,8,GRAY)
def table(p,x,y,width,rows,widths=None,rh=30):
    widths=widths or [1/len(rows[0])]*len(rows[0])
    for i,row in enumerate(rows):
        if i==0:box(p,x,y+i*rh,width,rh,(.89,.92,.96),r=2)
        else:line(p,(x,y+(i+1)*rh),(x+width,y+(i+1)*rh),(.85,.85,.85),.5)
        xx=x
        for j,v in enumerate(row):
            ww=width*widths[j];t(p,xx+7,y+i*rh+6,ww-14,rh-7,str(v),8.5,BLUE if i==0 else N);xx+=ww
def phone(p,x,y,w=130,h=235):
    box(p,x,y,w,h,N,r=15);box(p,x+7,y+8,w-14,h-16,WHITE,r=10)
    box(p,x+w*.34,y+13,w*.32,4,N,r=2)
    t(p,x+14,y+30,w-28,28,'株式会社介護NEXT\n採用担当',7.4)
    box(p,x+13,y+65,w-26,72,PANEL,r=4)
    t(p,x+20,y+73,w-40,58,'ご応募ありがとう\nございます。\n面接のご希望日時を\nお選びください。',8)
    box(p,x+13,y+147,w-26,22,ORANGE,r=9);t(p,x+17,y+151,w-34,16,'面接日時を予約する',7.5,WHITE,align=1)
    box(p,x+25,y+183,w-38,27,BLUE,r=4);t(p,x+29,y+189,w-46,16,'予約が完了しました',7,WHITE,align=1)
def timeline(p,x,y,w,labels):
    line(p,(x+10,y),(x+w-10,y),LIGHT,2)
    for i,(head,sub) in enumerate(labels):
        xx=x+10+i*(w-20)/(len(labels)-1);p.draw_circle((xx,y),4,fill=ORANGE if i<len(labels)-1 else BLUE,color=None)
        t(p,xx-48,y+15,96,22,head,10,BLUE,align=1);t(p,xx-58,y+41,116,35,sub,8,GRAY,align=1)

# 1: preserve the source illustration, phone, moon, skyline and exact cover layout.
src=fitz.open(R/'source-aplace.pdf');doc.insert_pdf(src,from_page=0,to_page=0);p=doc[0]
p.insert_font(fontname='jp',fontfile=FONT);p.insert_font(fontname='num',fontbuffer=fitz.Font('hebo').buffer)
pix=p.get_pixmap()
for b in p.get_text('dict')['blocks']:
    if 'lines' not in b:continue
    for l in b['lines']:
        for s in l['spans']:
            x0,y0,x1,y1=s['bbox']
            if x0<500:
                rgb=tuple(c/255 for c in pix.pixel(int(x0)-3,int((y0+y1)/2))[:3])
                p.add_redact_annot(fitz.Rect(x0-1,y0-1,x1+2,y1+1),fill=rgb)
p.apply_redactions()
t(p,67.8,92,430,18,'H R  M O N S T E R  ／ 応募データ分析レポート',10.2,(1,.76,.51))
t(p,67.8,122,450,124,'株式会社介護NEXT様\n応募データ分析と\n応募対応自動化のご提案',31.4,WHITE)
t(p,81.8,268,375,47,'夜間・休日も含む返信速度の安定化から、\n無理なく小さく検証してみませんか',12.3,WHITE)
t(p,67.8,346,440,70,'対象期間：2026/7/21〜2026/10/21（直近3カ月）\n補足：直近12カ月（2025/10/21〜2026/10/21）\n集計日：2026/10/22　出典：HRモンスター利用データ\n株式会社robottte ｜ 2026年10月22日',9,(.74,.80,.89))

# 2: source's six-card summary.
p=base(2,'分析のサマリー','夜間・休日にも応募が届いています。取り込み後の連絡と予約を、同じ指標で検証します。')
for i,(v,l,n) in enumerate([('30%','夜間18〜翌6時に届く応募','47／157件・直近3カ月'),('28%','土日祝に届く応募','44／157件・夜間との重複あり'),('21.9%','連絡つかず＋面接前辞退','329／1,499件・12カ月・全経路'),('約14分','取り込みまでの中央値','応募日時→レコード作成・157件'),('6.0日','応募→面接予定日（中央値）','487件・12カ月・実施は未確認'),('5.1%','採用段階の費用金額化率','6／117件・採用単価は未算定')]):
    metric(p,65+(i%3)*242,106+(i//3)*132,228,119,v,l,n,ORANGE if i<3 else BLUE)
note(p,65,382,710,'時間帯は時刻判定可能な外部媒体157件。選考・面接予定・費用はそれぞれ別の対象・分母です。',25)

# 3: bars, weekday split and media table, matching original composition.
p=base(3,'応募が届く時間帯','媒体応募の30%が夜間（18〜翌6時）、28%が土日祝に届いています。','※ 外部媒体181件から時刻不明24件を除外。媒体コードなし117件は含まず。人数ではなく応募レコード数。')
box(p,65,104,387,308);smalltitle(p,79,117,360,'時間帯別の応募数（157件／直近3カ月）')
for j,(label,v,c) in enumerate([('早朝（6〜9時）',15,LIGHT),('日中（9〜18時）',95,BLUE),('夜（18〜22時）',33,ORANGE),('深夜（22〜翌6時）',14,ORANGE)]):bar(p,79,151+j*31,356,label,v,95,f'{v}件 {v/157:.1%}',c,labelw=103)
note(p,79,292,354,'夜間は47件（29.9%）。\n時刻の分かる応募のみで集計しています。\n日付のみの媒体を「深夜0時」とは数えていません。',75)
box(p,468,104,309,71);smalltitle(p,481,116,280,'曜日区分')
box(p,481,143,283,18,ORANGE,r=2);box(p,481,143,283*113/157,18,BLUE,r=2)
t(p,487,146,165,15,'平日 113件 72%',7.5,WHITE);t(p,685,146,75,15,'土日祝44件',7.5,WHITE)
box(p,468,187,309,225);smalltitle(p,481,199,280,'媒体別（時刻判定可能な応募）')
table(p,481,225,283,[['媒体','件数'],['ジョブメドレー','106'],['ウェルミージョブ','37'],['キャリオス ワーク','10'],['Airwork2.0／engage','3／1'],['合計','157']],[.77,.23],24)

# 4: time axis and operation histogram.
p=base(4,'担当者の操作時間と応募の時間帯','操作は主に平日日中に集中していますが、土日祝や夕方にも記録があります。','※ 操作記録から固定の勤務時間・不在時間・電話や媒体画面での連絡状況は確定できません。')
box(p,65,104,712,132);smalltitle(p,79,116,680,'1日の時間軸で見る「応募」と「操作」')
x=80;yy=157
for start,end,color,label in [(0,6,ORANGE,'深夜'),(6,9,LIGHT,'早朝'),(9,18,BLUE,'日中 95件'),(18,22,ORANGE,'夜33件'),(22,24,ORANGE,'深夜')]:
    xx=x+start/24*680;ww=(end-start)/24*680;box(p,xx,yy,ww-2,26,color,r=2);t(p,xx+2,yy+7,ww-6,17,label,8,WHITE,align=1)
for h in [0,6,9,12,18,22,24]:t(p,x+h/24*680-12,195,30,16,f'{h}時',7,GRAY,align=1)
box(p,65,248,407,164);smalltitle(p,79,260,375,'能動操作の参考集合（3カ月・4,750件）')
ops=json.loads((R/'part1-data.json').read_text())['operation_logs']['active_logs']['hour_bins']
for h in range(24):
    v=ops[str(h)];xx=81+h*15.4;hh=62*v/975
    if v:box(p,xx,364-hh,10,hh,ORANGE if h<9 or h>=18 else BLUE,r=1)
for h in [0,6,9,12,18,23]:t(p,77+h*15.4,372,24,16,str(h),7,GRAY)
box(p,488,248,289,164);t(p,502,262,260,43,'86.3%',30,BLUE,bold=True);t(p,502,307,260,24,'平日9〜18時の操作割合',11)
note(p,502,342,260,'土日祝にも381件・18日の操作記録。\n「休日は対応なし」とは判断できません。',58)

# 5: four metrics and measured-contact timeline.
p=base(5,'取り込みと最初の送信を分けて評価','取り込みは中央値約14分。電話等を含む、実際の初回連絡時間は別途計測が必要です。','※ 送信は観測58件に限定。ログのない99件を未対応とは判定しません。到達・既読も保証しません。')
for i,(v,l) in enumerate([('13.97分','取り込み中央値・157件'),('14.50分','取り込み平均・157件'),('10.50時間','最初の送信ログ中央値・58件'),('58 / 157','送信ログを観測できた応募')]):metric(p,65+i*182,105,166,94,v,l,accent=BLUE if i%2==0 else ORANGE)
box(p,65,213,712,199);smalltitle(p,80,226,680,'応募からの流れと、今回データで観測できる範囲')
timeline(p,115,278,595,[('応募','時間帯を判定：157件'),('取り込み','中央値 約14分'),('送信ログ','観測：58件'),('初回連絡','電話等も含め別途確認')])
note(p,80,369,680,'取り込み＝レコード作成日時との差。送信＝メール・媒体メッセージで観測された最も早い記録。\n送信ログの中央値は取り込み中央値と対象が異なるため、単純な差引きはしません。',34)

# 6: paired comparison chart rather than text-only table.
p=base(6,'1年間で見た応募の傾向','3カ月・12カ月とも夜間・土日祝の応募があります。同じ定義で比較しています。','※ 3カ月157件、12カ月887件。時刻不明24／128件を除外。夜間と土日祝は重複します。')
box(p,65,104,463,308);smalltitle(p,80,117,430,'時間帯・曜日の構成比')
box(p,80,146,10,10,BLUE,r=1);t(p,97,142,150,22,'直近3カ月（157件）',8)
box(p,270,146,10,10,ORANGE,r=1);t(p,287,142,200,22,'直近12カ月（887件）',8)
for i,(label,a,b) in enumerate([('夜間 18〜翌6時',29.94,35.29),('土日祝',28.03,26.04),('平日9〜18時以外（仮定）',55.41,59.08)]):
    y=181+i*72;t(p,80,y,420,19,label,10)
    for j,(v,c) in enumerate([(a,BLUE),(b,ORANGE)]):
        box(p,80,y+24+j*18,345*v/65,12,c,r=2);t(p,87+345*v/65,y+20+j*18,65,18,f'{v:.1f}%',8,c)
box(p,544,104,233,308);t(p,560,124,200,31,'比較の読み方',15,BLUE)
t(p,560,173,200,84,'夜間・休日を含む\n返信速度の安定化を\n検証します。',17)
note(p,560,284,200,'営業時間は未確認です。\n「平日9〜18時以外」は\n土日祝休みを置いた仮定で、\n実際の不在時間ではありません。',100)

# 7: source's horizontal stage chart and highlighted attrition card.
p=base(7,'選考の進み具合（現在の段階）','連絡つかず・面接前辞退は21.9%。企業判断の不採用と分けて確認します。','※ 12カ月・全経路1,499応募レコード。2026/10/22抽出時点の段階。人物の重複統合なし。')
box(p,65,104,406,308);smalltitle(p,79,117,376,'12カ月・全経路（1,499件）の現在の段階')
for i,(lab,v,c) in enumerate([('連絡つかず',133,ORANGE),('面接前辞退',196,ORANGE),('面接前不採用',582,BLUE),('面接後不採用',161,LIGHT),('採用段階',117,LIGHT),('段階不明',188,LIGHT),('その他',122,LIGHT)]):bar(p,79,151+i*31,376,lab,v,582,f'{v}件 {v/1499:.1%}',c,105)
box(p,487,104,290,120,PALE);t(p,503,114,255,47,'21.9%',34,ORANGE,bold=True);t(p,503,166,255,25,'連絡つかず＋面接前辞退',12)
note(p,503,194,255,'133件 ＋ 196件 ＝ 329件／1,499件',24)
box(p,487,237,290,175);smalltitle(p,503,249,255,'直近3カ月も分けて確認')
t(p,503,281,255,40,'20.8%',28,BLUE,bold=True);note(p,503,326,255,'62／298件・全経路\n採用段階は入社済みを意味しません。\n現在段階から累積面接率は算定しません。',75)

# 8: source's metric column and process timeline.
p=base(8,'応募から面接予定日までの日数','12カ月の中央値は6日。予定日の登録と、面接の実施を区別します。','※ 全経路。応募JST日付とカスタム項目「面接日時」の予定日との差。一次面接・実施・登録時刻は未確認。')
metric(p,65,104,350,93,'6.0日','12カ月・予定日までの中央値','有効487件／平均7.19日／0〜34日',BLUE)
metric(p,65,210,350,93,'5.5日','直近3カ月・予定日までの中央値','有効90件／平均7.06日／0〜30日',ORANGE)
box(p,65,316,350,96);note(p,80,331,320,'12カ月：入力502件から応募日前7件、期間末後8件を除外。3カ月：入力99件から各1件・8件を除外。',65)
box(p,431,104,346,308);smalltitle(p,447,117,310,'検証で区別して記録すること')
for i,(h,s) in enumerate([('応募日時','取り込み日時・最初の連絡も記録'),('面接予約の確定','予約成立時刻と予定日を別々に保存'),('面接の実施','辞退・変更・不来場も確認')]):
    y=165+i*77;p.draw_circle((454,y+7),12,fill=ORANGE if i==2 else BLUE,color=None);t(p,445,y-1,18,20,str(i+1),9,WHITE,align=1)
    t(p,480,y-4,275,24,h,13);note(p,480,y+26,275,s,33)
    if i<2:line(p,(454,y+22),(454,y+61),LIGHT,1)

# 9: show missingness as an actual stacked graph, not invented cost bars.
p=base(9,'採用費を比較できる記録を整える','費用の入力が限られるため、経路別の代表単価・年間削減額は算定しません。','※ 12カ月・採用段階117件。採用段階は入社確認ではありません。税区分・費用範囲も未確定。')
box(p,65,104,409,308);smalltitle(p,80,118,375,'採用段階117件の採用費データ')
t(p,80,159,375,45,'5.1%',34,ORANGE,bold=True);t(p,80,210,375,26,'金額化できるのは6件／117件',12)
xx=80
for n,c in [(6,ORANGE),(1,BLUE),(110,LIGHT)]:box(p,xx,257,375*n/117,25,c,r=0);xx+=375*n/117
for j,(c,s) in enumerate([(ORANGE,'金額化可能：6件（うち4件は0）'),(BLUE,'非空だが金額換算不可：1件'),(LIGHT,'費用の非空入力なし：110件')]):
    box(p,80,303+j*28,10,10,c,r=1);t(p,98,299+j*28,350,23,s,9)
box(p,490,104,287,308);smalltitle(p,506,118,254,'比較前にそろえる情報')
for i,(h,s) in enumerate([('入社の確認','採用段階と入社日を区別する'),('費用の範囲','紹介料・広告費・通信費等を統一'),('欠損の扱い','未入力を0円にせず、入力率を併記')]):
    t(p,506,159+i*75,254,24,h,13,BLUE);note(p,506,188+i*75,254,s,40)

# 10: two-column feature inventory.
p=base(10,'HRモンスターの活用状況','メール・媒体メッセージの送信実績を活かし、重複送信を防いで予約導線を整えます。','※ 指定ログ0件は、外部ツールも含めた未利用の断定ではありません。送信は到達・既読を意味しません。')
box(p,65,104,349,308);box(p,429,104,348,308,PALE)
smalltitle(p,81,119,315,'✓ 利用記録あり　既存の連絡・管理')
for i,(h,s) in enumerate([('メール送信','3カ月28件／12カ月281件'),('媒体メッセージ送信','送信記録あり。既存対応との重複を確認'),('シナリオ経由メール','12カ月に2件の送信記録')]):
    t(p,81,164+i*76,315,24,h,12);note(p,81,193+i*76,315,s,37)
smalltitle(p,445,119,315,'追加検証　予約・自動対応')
for i,(h,s) in enumerate([('SMS・予約・自動アクション','12カ月の指定ログは0件'),('予約リンク・自動フロー','現存の対象設定は0件'),('送信条件を確認','連絡済み・辞退済みの除外、停止・通知')]):
    t(p,445,164+i*76,315,24,h,12);note(p,445,193+i*76,315,s,37)

# 11: before/after comparison design, with measurable KPIs instead of unverified case claims.
p=base(11,'導入前後で効果を確かめる','他社の改善率を達成見込みに置かず、貴社の同じ指標で比較します。')
box(p,65,104,406,308,WHITE,border=LIGHT);smalltitle(p,81,119,375,'導入前 → 検証期間 → 継続判断')
for i,(h,s,c) in enumerate([('導入前','連絡・予約・\n作業時間を記録',LIGHT),('検証中','一次返信と\n予約導線を追加',ORANGE),('比較','同じ条件で\n変化を確認',BLUE)]):
    xx=82+i*130;box(p,xx,192,113,142,PANEL);box(p,xx,192,113,8,c,r=0);t(p,xx+10,219,93,26,h,15,c);t(p,xx+10,263,93,59,s,10)
    if i<2:arrow(p,(xx+116,258),(xx+127,258))
note(p,81,365,375,'対象媒体・期間・除外条件をそろえ、媒体構成や担当体制の変化も併記します。',38)
for i,(v,l,s) in enumerate([('返信速度','応募→取り込み→最初の連絡','電話・媒体も含めて計測'),('面接機会','設定・実施・辞退・不来場','予定日だけを実施と扱わない'),('運用負担','担当者の作業時間・追加費用','機会と費用を合わせて判断')]):
    y=104+i*105;box(p,487,y,290,96,PALE if i==0 else PANEL);t(p,503,y+9,256,30,v,21,ORANGE if i==0 else BLUE);t(p,503,y+44,256,23,l,10);note(p,503,y+70,256,s,22)

# 12: four measurement cards and green source-style takeaway.
p=base(12,'面接機会を測る共通のものさし','面接設定と実施を別々に記録し、同じ応募コホートで比較します。','※ 現在段階の件数から累積設定率・実施率は確定できません。再予約は重複計上しません。')
for i,(num,h,s) in enumerate([('01','面接設定率','予定が確定した応募\n÷ 対象応募'),('02','面接実施率','実施を確認した応募\n÷ 同じ対象応募'),('03','辞退・不来場','予約後の変化を記録\n理由も区別'),('04','継続観測','選考中は追跡\n入社まで確認')]):
    x=65+i*182;box(p,x,104,166,181,PALE if i==1 else PANEL);t(p,x+13,115,140,41,num,29,ORANGE if i==1 else BLUE,bold=True);t(p,x+13,167,140,27,h,14);t(p,x+13,211,140,61,s,10)
box(p,65,304,712,49,(.90,.96,.92));t(p,80,317,680,26,'同じ対象・同じ定義で比較し、追加広告費だけに頼らず面接の機会を確かめます。',11,GREEN)
note(p,65,370,712,'設定の成立日時、面接予定日、実施確認日を分けて保存。導入前後で媒体構成や応募数が変わった場合も併記します。',35)

# 13: restore four steps, example timeline and original-style phone mockup.
p=base(13,'ご提案：応募直後の自動対応','取り込み済みの応募に一次返信と予約導線を加え、返信速度の安定化を目指します。','※ 画面・文面・時刻はイメージ。機能・連携可否・夜間の送信方針は開始前に確認します。')
for i,(a,b) in enumerate([('現在も利用','① 応募の取り込み'),('追加検証','② 自動の一次返信'),('追加検証','③ 面接日程の予約'),('追加検証','④ 自動リマインド')]):
    x=65+i*100;box(p,x,104,94,84,PANEL if i==0 else PALE);t(p,x+9,113,78,16,a,7,GRAY if i==0 else ORANGE);t(p,x+9,137,78,40,b,10,BLUE)
box(p,65,200,394,212);smalltitle(p,80,214,363,'一次返信・予約の流れ（運用イメージ）')
timeline(p,107,275,306,[('応募','媒体から応募'),('取り込み','中央値約14分'),('一次返信','対象条件で自動送信'),('予約','応募者が枠を選択')])
note(p,80,370,363,'既存連絡との重複・辞退済みの送信を防止。\n予約までの時間は応募者の行動で異なります。',35)
box(p,475,104,302,308,(.89,.92,.96));phone(p,558,127,136,250)

# 14: source-style correspondence matrix.
p=base(14,'課題と打ち手の対応','確認できたデータに対して、一次返信・予約・記録の3点を検証します。')
rows=[['確認できた事実','打ち手','検証する指標'],['夜間30%・土日祝28%\n時刻判定可能157件','条件を合意して一次返信\n既存連絡との重複を防止','取り込み後の送信時間\n失敗・停止の運用'],['連絡つかず＋面接前辞退21.9%\n12カ月・全経路1,499件','予約リンクと変更・取消導線\n面接の設定・実施を記録','設定率・実施率\n辞退・不来場'],['面接予定日まで中央値6日\n12カ月・全経路487件','空き枠・担当者負担を確認\n変更とリマインドを整備','予約確定までの時間\n予定日までの日数'],['採用費の金額化6／117件\n採用段階・12カ月','入社・経路・費用をそろえる\n未入力を0円にしない','費用入力率\n確認済み入社・追加費用']]
table(p,65,105,712,rows,[.35,.34,.31],59)

# 15: equation cards preserving original cost-savings visual idiom.
p=base(15,'採用費削減を検証する手順','削減金額を先に置かず、入社と費用の記録、紹介利用の代替を確認します。','※ 現状は実入社数・比較可能な代表単価が未確定。年間削減額は算定しません。')
for i,(h,s) in enumerate([('入社を確認','入社日・採用経路\n採用段階と区別'),('費用を統一','広告・紹介・通信費\n費用範囲と期間'),('代替を確認','媒体の入社増と\n紹介採用減を確認')]):
    x=65+i*247;box(p,x,105,218,104,PANEL if i!=2 else PALE);t(p,x+13,117,190,30,h,19,ORANGE if i==2 else BLUE);t(p,x+13,157,190,46,s,10)
    if i<2:arrow(p,(x+224,155),(x+240,155))
box(p,65,233,712,100);smalltitle(p,81,245,680,'記録がそろった後の評価式（考え方）')
t(p,81,281,680,39,'代替できた紹介採用人数 × 比較可能な単価差 − 追加運用費',18,BLUE,align=1)
box(p,65,351,712,61,PALE);t(p,81,366,680,35,'媒体からの入社増だけを、そのまま採用費削減とは扱いません。\n利用料・通信費・設定費・担当者の運用時間も合わせて評価します。',10)

# 16: original three plan cards, with 29/52/60 scenario graph below.
p=base(16,'月間の対応件数と参考料金','月約60件の外部媒体応募。料金は参考試算とし、既存ライト契約の範囲を先に確認します。','※ 税別・元資料記載の料金。正式料金・課金対象・通信費・既存契約との差額は要確認。以下は追加請求額ではありません。')
for i,(h,f,v,c) in enumerate([('スポット（従量制）','0円＋1件1,800円','52,200円',BLUE),('エントリープラン','月6,980円＋1件1,200円','41,780円',BLUE),('ライトプラン','月額29,800円・定額','29,800円',GREEN)]):
    x=65+i*242;box(p,x,104,228,149,WHITE,border=LIGHT);t(p,x+13,117,202,26,h,13,c);t(p,x+13,149,202,23,f,8.5,GRAY);t(p,x+13,181,202,38,v,25,c,bold=True);t(p,x+13,225,202,20,'仮に月29件が課金対象の場合',8,GRAY)
box(p,65,267,712,145,PANEL);smalltitle(p,80,278,680,'仮の月間課金件数別・参考月額')
table(p,80,302,683,[['仮の件数','スポット','エントリー','ライト'],['52件','93,600円','69,380円','29,800円'],['60件','108,000円','78,980円','29,800円']],[.22,.26,.26,.26],25)
note(p,80,383,683,'件数の目安：外部媒体181÷3＝約60.3件／月。平日9〜18時・土日祝休みの仮定では87÷3＝29件／月。',24)

# 17: restore 2x2 check cards, checklist icon and navy call to action.
p=base(17,'小さく始める検証のご提案','対象媒体・時間帯・課金範囲を合意し、まず4週間を目安に運用と効果を確かめませんか。')
for i,(h,s) in enumerate([('① 初期対応','取り込み後の送信時間と重複・失敗を確認'),('② 面接機会','設定・実施・辞退・不来場を分けて計測'),('③ 採用費','入社・費用の記録をそろえて追跡'),('④ 運用負担','担当者の作業時間と追加費用を確認')]):
    x=65+(i%2)*288;y=105+(i//2)*104;box(p,x,y,274,91,PALE if i==1 else PANEL);t(p,x+13,y+12,248,25,h,12,ORANGE if i==1 else BLUE);t(p,x+13,y+47,248,37,s,10)
box(p,664,135,97,143,WHITE,border=BLUE);box(p,688,127,49,15,BLUE)
for j in range(4):
    yy=166+j*26;p.draw_polyline([(676,yy),(682,yy+6),(694,yy-7)],color=ORANGE,width=2);line(p,(704,yy),(747,yy),LIGHT,2)
box(p,65,332,712,51,BLUE);t(p,81,346,680,30,'対象媒体・費用・期間を確認し、検証開始の条件を一緒に決めませんか。',12,WHITE,align=1)
note(p,65,393,712,'4週間・目標値は合意前の提案です。件数が不足すれば観測を延長し、入社・費用は選考完了まで追跡します。',23)

# 18: restore two columns, concise definitions and limitations.
p=base(18,'付録：データの定義と注意点','集計日：2026/10/22　出典：HRモンスター利用データ（読み取り専用集計）')
for x,title,items in [(65,'定義',[('期間','3カ月：2026/7/21〜10/21（93日）。\n12カ月：2025/10/21〜2026/10/21（366日）。'),('時刻','JSTの開始日0時以上、10/22 0時未満。\nDB日時をUTCとして＋9時間で集計。'),('対象・単位','応募あり・削除なし。アーカイブを含む。\n3カ月298件／12カ月1,499件。応募レコード単位。'),('時間帯の分母','外部媒体181／1,015件から時刻不明24／128件を\n除外し157／887件。媒体コードなしは含まない。')]),(429,'注意点',[('重複・段階','人物の再応募は統合しない。段階は抽出時点の\n現在値で、累積面接率・実入社数は確定できない。'),('ログと実態','操作＝連絡、送信＝到達、予定日＝実施ではない。\n電話・未取込の媒体連絡は把握できない。'),('土日祝・料金','内閣府公表の祝日を使用。会社独自休業日は不明。\n料金は元資料に基づく参考試算。既存契約は別途確認。'),('データ範囲','媒体コードなしにも媒体応募があり、媒体分析は\n全媒体を網羅しない。費用未入力は0円にしない。')])]:
    box(p,x,104,348,308);smalltitle(p,x+15,117,318,title)
    for i,(h,s) in enumerate(items):
        yy=150+i*63;t(p,x+15,yy,318,20,h,10,BLUE);t(p,x+15,yy+23,318,38,s,8.2)

out=R/'20261022介護NEXT様_ロボご提案.pdf'
try:doc.subset_fonts()
except AttributeError:pass
doc.set_metadata({'title':'株式会社介護NEXT様 応募データ分析と応募対応自動化のご提案','author':'株式会社robottte','subject':'元資料のグラフ・図解・レイアウトを復元した改訂版'})
doc.save(out,garbage=4,deflate=True);doc.close()
review=R/'review-visual';review.mkdir(exist_ok=True);d=fitz.open(out)
full='\n\n'.join(f'PAGE {i+1}\n'+p.get_text() for i,p in enumerate(d));(R/'proposal-text.txt').write_text(full)
assert len(d)==18
for forbidden in ['エイプレイス','約110万円','約91.0万円','64%','71%','平日7〜16時']:
    assert forbidden not in full,forbidden
for i,p in enumerate(d):p.get_pixmap(matrix=fitz.Matrix(1.5,1.5)).save(str(review/f'page-{i+1:02}.png'))
for start in range(0,18,6):
    c=fitz.open();p=c.new_page(width=1263,height=675)
    for j in range(6):
        pix=d[start+j].get_pixmap();p.insert_image(fitz.Rect((j%3)*421,(j//3)*337.5,(j%3+1)*421,(j//3+1)*337.5),stream=pix.tobytes('png'))
    p.get_pixmap().save(str(review/f'contact-{start//6+1}.png'))
(R/'visual-layout-check.json').write_text(json.dumps({'pages':18,'text_boxes':len(checks),'min_font_size':min(c['size'] for c in checks),'fit_checks':checks},ensure_ascii=False,indent=2))
print(f'Built {out}: 18 pages, {len(checks)} text regions checked. Desktop copy pending visual review.')
