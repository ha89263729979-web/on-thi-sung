"""Extract the original static figure regions from the two supplied PDFs.
Usage: python3 scripts/extract-figures.py /path/to/source-pdfs
Requires PyMuPDF. No procedural sequences are added. Page numbers are 1-based PDF page indexes.
"""
from pathlib import Path
import argparse, json
import fitz

root = Path(__file__).resolve().parents[1]
assets = root / 'app/src/main/assets'
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('pdf_dir', type=Path)
args = parser.parse_args()

# (id, PDF family, PDF page, figure number, Russian title, Vietnamese title, source image bounding box)
records = [
 ('pm-overview','pm',7,1,'Пистолет Макарова','Súng ngắn Makarov (PM)',(187.8,56.7,435.9,254.3)),
 ('pm-02','pm',10,2,'Рамка со стволом и спусковой скобой','Khung súng, nòng và vành bảo vệ cò',(184.8,173.7,439.0,372.3)),
 ('pm-03','pm',11,3,'Затвор','Khóa nòng',(146.3,56.7,477.5,250.5)),
 ('pm-04','pm',12,4,'Части ударно-спускового механизма','Các bộ phận của cơ cấu cò và búa đập',(162.5,56.7,461.3,270.1)),
 ('pm-05','pm',12,5,'Возвратная пружина','Lò xo hồi vị',(100.2,406.8,523.5,489.7)),
 ('pm-06','pm',13,6,'Рукоятка с винтом','Tay cầm có vít',(95.1,106.2,289.3,309.5)),
 ('pm-07','pm',12,7,'Затворная задержка','Bộ phận giữ khóa nòng',(96.6,621.6,287.8,744.7)),
 ('pm-08','pm',13,8,'Магазин','Hộp tiếp đạn',(99.2,358.9,326.3,452.5)),
 ('pm-09','pm',13,9,'Подаватель','Bàn nâng đạn',(133.2,633.9,215.8,700.2)),
 ('pm-10','pm',13,10,'Пружина подавателя','Lò xo bàn nâng đạn',(274.8,634.0,540.9,695.8)),
 ('pm-11','pm',14,11,'Принадлежность к пистолету','Phụ kiện súng ngắn PM',(121.3,304.1,502.5,572.3)),
 ('ak-01','ak',5,1,'Автоматы Калашникова','Các mẫu súng Kalashnikov',(86.1,472.0,501.1,630.2)),
 ('ak-overview','ak',8,2,'Устройство автомата','Tổng quan cấu tạo Kalashnikov',(111.1,141.2,514.0,351.3)),
 ('ak-03','ak',9,3,'Ствол','Nòng súng',(85.1,85.4,490.3,146.5)),
 ('ak-04','ak',9,4,'Основание мушки','Đế đầu ngắm',(207.6,402.9,417.5,529.1)),
 ('ak-05','ak',10,5,'Прицел','Bộ phận ngắm',(126.8,85.1,287.6,213.0)),
 ('ak-06','ak',10,6,'Ствольная коробка','Hộp khóa nòng',(88.2,430.3,314.4,578.4)),
 ('ak-07','ak',10,7,'Крышка ствольной коробки','Nắp hộp khóa nòng',(85.1,650.8,322.2,723.8)),
 ('ak-08','ak',11,8,'Затворная рама с газовым поршнем','Bệ khóa nòng cùng piston khí',(159.4,139.3,465.6,227.3)),
 ('ak-09','ak',11,9,'Затвор','Khóa nòng',(85.1,410.4,335.1,514.4)),
 ('ak-10','ak',11,10,'Возвратный механизм','Cơ cấu hồi vị',(177.9,643.3,447.1,680.3)),
 ('ak-11','ak',12,11,'Газовая трубка со ствольной накладкой','Ống dẫn khí cùng ốp nòng phía trên',(184.4,205.8,440.7,265.8)),
 ('ak-12','ak',12,12,'Части ударно-спускового механизма','Các bộ phận của cơ cấu cò và búa đập',(85.0,558.0,515.0,747.0)),
 ('ak-13','ak',13,13,'Цевье','Ốp tay phía trước',(105.3,319.3,266.4,399.3)),
 ('ak-14','ak',13,14,'Магазин','Hộp tiếp đạn',(85.1,505.1,352.2,607.1)),
 ('ak-15','ak',14,15,'Штык-нож','Dao lê',(190.8,93.8,256.8,199.8)),
 ('ak-16','ak',14,16,'Ножны','Bao dao lê',(370.5,93.8,424.4,177.8)),
 ('ak-17','ak',14,17,'Принадлежность','Phụ kiện',(108.0,310.4,465.6,396.5)),
]
files = {'pm': 'Пистолет_Макарова.pdf', 'ak': 'Автомат Калашникова.pdf'}
documents = {family: fitz.open(args.pdf_dir / filename) for family, filename in files.items()}
out_dir = assets / 'figures'
out_dir.mkdir(parents=True, exist_ok=True)
figures=[]
for id, family, page, number, ru, vi, rect in records:
    source_page = documents[family][page - 1]
    clip = fitz.Rect(*rect) + (-1.5,-1.5,1.5,1.5)
    pix = source_page.get_pixmap(matrix=fitz.Matrix(3,3), clip=clip, alpha=False, annots=False)
    filename = id + '.png'
    pix.save(out_dir / filename)
    pages = '12–13' if id == 'ak-12' else str(page)
    figures.append({
        'id': id, 'src':'figures/' + filename,
        'title': {'ru':f'Рис. {number}. {ru}', 'vi':f'Hình {number}. {vi}'},
        'caption': {'ru':f'Оригинальная иллюстрация · {files[family]}, стр. {pages}.',
                    'vi':f'Hình trích từ PDF gốc · {files[family]}, trang {pages}.'},
        'source':{'file':files[family],'page':page,'figure':number},
    })
(assets/'figure-catalog.json').write_text(json.dumps(figures, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
print(f'Extracted {len(figures)} static original illustrations.')
