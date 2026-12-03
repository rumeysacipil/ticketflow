-- Türkiye'deki Gerçekçi Etkinlikler ve Mekanlar
-- Toplam 20 popüler etkinlik ve her birine koltuk şablonları

INSERT INTO events (id, name, venue, city, category, event_date, price, image_url) VALUES
-- Konserler
('e-k1', 'Yüzyüzeyken Konuşuruz Konseri', 'KüçükÇiftlik Park', 'İstanbul', 'Konser', '2026-07-15 21:00:00', 500.00, 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=400&q=80'),
('e-k2', 'Melike Şahin Harbiye Konseri', 'Harbiye Cemil Topuzlu Açıkhava', 'İstanbul', 'Konser', '2026-07-20 21:15:00', 950.00, 'https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?auto=format&fit=crop&w=400&q=80'),
('e-k3', 'Mabel Matiz Ankara Konseri', 'Atılım Sahnesi', 'Ankara', 'Konser', '2026-08-05 20:30:00', 800.00, 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=400&q=80'),
('e-k4', 'Sena Şener İzmir Konseri', 'Kültürpark Açıkhava Tiyatrosu', 'İzmir', 'Konser', '2026-08-12 21:00:00', 450.00, 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=400&q=80'),
('e-k5', 'Mor ve Ötesi Senfonik', 'Zorlu PSM Turkcell Sahnesi', 'İstanbul', 'Konser', '2026-09-01 21:00:00', 1200.00, 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=400&q=80'),
('e-k6', 'Gripin Akustik', 'IF Performance Hall Beşiktaş', 'İstanbul', 'Konser', '2026-09-10 22:00:00', 400.00, 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=400&q=80'),

-- Tiyatrolar
('e-t1', 'Zengin Mutfağı - Şener Şen', 'Maximum Uniq Hall', 'İstanbul', 'Tiyatro', '2026-07-18 20:30:00', 650.00, 'https://images.unsplash.com/photo-1460723237483-7a6dc9d0b212?auto=format&fit=crop&w=400&q=80'),
('e-t2', 'Cimri - Semaver Kumpanya', 'Caddebostan Kültür Merkezi', 'İstanbul', 'Tiyatro', '2026-07-25 20:30:00', 300.00, 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=400&q=80'),
('e-t3', 'Amadeus', 'Zorlu PSM Turkcell Sahnesi', 'İstanbul', 'Tiyatro', '2026-08-22 20:30:00', 1100.00, 'https://images.unsplash.com/photo-1516307364728-22f127179790?auto=format&fit=crop&w=400&q=80'),
('e-t4', 'Taxim Tiyatro Oyunu', 'Baba Sahne', 'İstanbul', 'Tiyatro', '2026-09-05 20:30:00', 350.00, 'https://images.unsplash.com/photo-1585699324551-f6c309eed262?auto=format&fit=crop&w=400&q=80'),
('e-t5', 'Kuğu Gölü Balesi', 'AKM Opera Salonu', 'İstanbul', 'Tiyatro', '2026-09-15 19:30:00', 500.00, 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=400&q=80'),

-- Stand-up
('e-s1', 'Doğu Demirkol Tek Kişilik Gösteri', 'Bostancı Gösteri Merkezi', 'İstanbul', 'Stand-up', '2026-07-22 21:00:00', 550.00, 'https://images.unsplash.com/photo-1585699324551-f6c309eed262?auto=format&fit=crop&w=400&q=80'),
('e-s2', 'Kaan Sekban Saçmalar', 'Zorlu PSM Drama Sahnesi', 'İstanbul', 'Stand-up', '2026-08-10 20:30:00', 450.00, 'https://images.unsplash.com/photo-1485872299829-c673f5194813?auto=format&fit=crop&w=400&q=80'),
('e-s3', 'Baturay Özdemir Stand-up', 'MEB Şura Salonu', 'Ankara', 'Stand-up', '2026-08-18 21:00:00', 500.00, 'https://images.unsplash.com/photo-1527224857830-43a7acc85260?auto=format&fit=crop&w=400&q=80'),
('e-s4', 'Mesut Süre ile İlişki Testi', 'Jolly Joker Kartal İstMarina', 'İstanbul', 'Stand-up', '2026-09-08 21:00:00', 400.00, 'https://images.unsplash.com/photo-1585699324551-f6c309eed262?auto=format&fit=crop&w=400&q=80'),

-- Spor
('e-sp1', 'Galatasaray - Fenerbahçe Derbisi', 'Rams Park', 'İstanbul', 'Spor', '2026-08-30 20:00:00', 1500.00, 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=400&q=80'),
('e-sp2', 'Anadolu Efes - Real Madrid', 'Sinan Erdem Spor Salonu', 'İstanbul', 'Spor', '2026-10-10 20:30:00', 600.00, 'https://images.unsplash.com/photo-1518063319789-7217e6706b04?auto=format&fit=crop&w=400&q=80');


-- Koltukların Oluşturulması (Her Etkinlik için A, B, C sıraları, 1-5 arası koltuklar)
-- e-k1
INSERT INTO seats (event_id, seat_code, row_name, seat_number, status) VALUES
('e-k1','A1','A',1,'AVAILABLE'), ('e-k1','A2','A',2,'AVAILABLE'), ('e-k1','A3','A',3,'AVAILABLE'), ('e-k1','A4','A',4,'AVAILABLE'), ('e-k1','A5','A',5,'AVAILABLE'),
('e-k1','B1','B',1,'AVAILABLE'), ('e-k1','B2','B',2,'AVAILABLE'), ('e-k1','B3','B',3,'AVAILABLE'), ('e-k1','B4','B',4,'AVAILABLE'), ('e-k1','B5','B',5,'AVAILABLE');

-- e-k2
INSERT INTO seats (event_id, seat_code, row_name, seat_number, status) VALUES
('e-k2','A1','A',1,'AVAILABLE'), ('e-k2','A2','A',2,'AVAILABLE'), ('e-k2','A3','A',3,'AVAILABLE'), ('e-k2','A4','A',4,'AVAILABLE'), ('e-k2','A5','A',5,'AVAILABLE'),
('e-k2','B1','B',1,'AVAILABLE'), ('e-k2','B2','B',2,'AVAILABLE'), ('e-k2','B3','B',3,'AVAILABLE'), ('e-k2','B4','B',4,'AVAILABLE'), ('e-k2','B5','B',5,'AVAILABLE');

-- e-k3
INSERT INTO seats (event_id, seat_code, row_name, seat_number, status) VALUES
('e-k3','A1','A',1,'AVAILABLE'), ('e-k3','A2','A',2,'AVAILABLE'), ('e-k3','A3','A',3,'AVAILABLE'), ('e-k3','A4','A',4,'AVAILABLE'), ('e-k3','A5','A',5,'AVAILABLE');

-- e-k4
INSERT INTO seats (event_id, seat_code, row_name, seat_number, status) VALUES
('e-k4','A1','A',1,'AVAILABLE'), ('e-k4','A2','A',2,'AVAILABLE'), ('e-k4','A3','A',3,'AVAILABLE'), ('e-k4','A4','A',4,'AVAILABLE'), ('e-k4','A5','A',5,'AVAILABLE');

-- e-k5
INSERT INTO seats (event_id, seat_code, row_name, seat_number, status) VALUES
('e-k5','A1','A',1,'AVAILABLE'), ('e-k5','A2','A',2,'AVAILABLE'), ('e-k5','A3','A',3,'AVAILABLE'), ('e-k5','A4','A',4,'AVAILABLE'), ('e-k5','A5','A',5,'AVAILABLE'),
('e-k5','B1','B',1,'AVAILABLE'), ('e-k5','B2','B',2,'AVAILABLE'), ('e-k5','B3','B',3,'AVAILABLE'), ('e-k5','B4','B',4,'AVAILABLE'), ('e-k5','B5','B',5,'AVAILABLE'),
('e-k5','C1','C',1,'AVAILABLE'), ('e-k5','C2','C',2,'AVAILABLE'), ('e-k5','C3','C',3,'AVAILABLE'), ('e-k5','C4','C',4,'AVAILABLE'), ('e-k5','C5','C',5,'AVAILABLE');

-- e-k6
INSERT INTO seats (event_id, seat_code, row_name, seat_number, status) VALUES
('e-k6','A1','A',1,'AVAILABLE'), ('e-k6','A2','A',2,'AVAILABLE'), ('e-k6','A3','A',3,'AVAILABLE'), ('e-k6','A4','A',4,'AVAILABLE'), ('e-k6','A5','A',5,'AVAILABLE');

-- e-t1
INSERT INTO seats (event_id, seat_code, row_name, seat_number, status) VALUES
('e-t1','A1','A',1,'AVAILABLE'), ('e-t1','A2','A',2,'AVAILABLE'), ('e-t1','A3','A',3,'AVAILABLE'), ('e-t1','A4','A',4,'AVAILABLE'), ('e-t1','A5','A',5,'AVAILABLE'),
('e-t1','B1','B',1,'AVAILABLE'), ('e-t1','B2','B',2,'AVAILABLE'), ('e-t1','B3','B',3,'AVAILABLE'), ('e-t1','B4','B',4,'AVAILABLE'), ('e-t1','B5','B',5,'AVAILABLE');

-- e-t2
INSERT INTO seats (event_id, seat_code, row_name, seat_number, status) VALUES
('e-t2','A1','A',1,'AVAILABLE'), ('e-t2','A2','A',2,'AVAILABLE'), ('e-t2','A3','A',3,'AVAILABLE'), ('e-t2','A4','A',4,'AVAILABLE'), ('e-t2','A5','A',5,'AVAILABLE');

-- e-t3
INSERT INTO seats (event_id, seat_code, row_name, seat_number, status) VALUES
('e-t3','A1','A',1,'AVAILABLE'), ('e-t3','A2','A',2,'AVAILABLE'), ('e-t3','A3','A',3,'AVAILABLE'), ('e-t3','A4','A',4,'AVAILABLE'), ('e-t3','A5','A',5,'AVAILABLE'),
('e-t3','B1','B',1,'AVAILABLE'), ('e-t3','B2','B',2,'AVAILABLE'), ('e-t3','B3','B',3,'AVAILABLE'), ('e-t3','B4','B',4,'AVAILABLE'), ('e-t3','B5','B',5,'AVAILABLE'),
('e-t3','C1','C',1,'AVAILABLE'), ('e-t3','C2','C',2,'AVAILABLE'), ('e-t3','C3','C',3,'AVAILABLE'), ('e-t3','C4','C',4,'AVAILABLE'), ('e-t3','C5','C',5,'AVAILABLE');

-- e-t4
INSERT INTO seats (event_id, seat_code, row_name, seat_number, status) VALUES
('e-t4','A1','A',1,'AVAILABLE'), ('e-t4','A2','A',2,'AVAILABLE'), ('e-t4','A3','A',3,'AVAILABLE'), ('e-t4','A4','A',4,'AVAILABLE'), ('e-t4','A5','A',5,'AVAILABLE');

-- e-t5
INSERT INTO seats (event_id, seat_code, row_name, seat_number, status) VALUES
('e-t5','A1','A',1,'AVAILABLE'), ('e-t5','A2','A',2,'AVAILABLE'), ('e-t5','A3','A',3,'AVAILABLE'), ('e-t5','A4','A',4,'AVAILABLE'), ('e-t5','A5','A',5,'AVAILABLE'),
('e-t5','B1','B',1,'AVAILABLE'), ('e-t5','B2','B',2,'AVAILABLE'), ('e-t5','B3','B',3,'AVAILABLE'), ('e-t5','B4','B',4,'AVAILABLE'), ('e-t5','B5','B',5,'AVAILABLE');

-- e-s1
INSERT INTO seats (event_id, seat_code, row_name, seat_number, status) VALUES
('e-s1','A1','A',1,'AVAILABLE'), ('e-s1','A2','A',2,'AVAILABLE'), ('e-s1','A3','A',3,'AVAILABLE'), ('e-s1','A4','A',4,'AVAILABLE'), ('e-s1','A5','A',5,'AVAILABLE');

-- e-s2
INSERT INTO seats (event_id, seat_code, row_name, seat_number, status) VALUES
('e-s2','A1','A',1,'AVAILABLE'), ('e-s2','A2','A',2,'AVAILABLE'), ('e-s2','A3','A',3,'AVAILABLE'), ('e-s2','A4','A',4,'AVAILABLE'), ('e-s2','A5','A',5,'AVAILABLE');

-- e-s3
INSERT INTO seats (event_id, seat_code, row_name, seat_number, status) VALUES
('e-s3','A1','A',1,'AVAILABLE'), ('e-s3','A2','A',2,'AVAILABLE'), ('e-s3','A3','A',3,'AVAILABLE'), ('e-s3','A4','A',4,'AVAILABLE'), ('e-s3','A5','A',5,'AVAILABLE');

-- e-s4
INSERT INTO seats (event_id, seat_code, row_name, seat_number, status) VALUES
('e-s4','A1','A',1,'AVAILABLE'), ('e-s4','A2','A',2,'AVAILABLE'), ('e-s4','A3','A',3,'AVAILABLE'), ('e-s4','A4','A',4,'AVAILABLE'), ('e-s4','A5','A',5,'AVAILABLE');

-- e-sp1
INSERT INTO seats (event_id, seat_code, row_name, seat_number, status) VALUES
('e-sp1','A1','A',1,'AVAILABLE'), ('e-sp1','A2','A',2,'AVAILABLE'), ('e-sp1','A3','A',3,'AVAILABLE'), ('e-sp1','A4','A',4,'AVAILABLE'), ('e-sp1','A5','A',5,'AVAILABLE'),
('e-sp1','B1','B',1,'AVAILABLE'), ('e-sp1','B2','B',2,'AVAILABLE'), ('e-sp1','B3','B',3,'AVAILABLE'), ('e-sp1','B4','B',4,'AVAILABLE'), ('e-sp1','B5','B',5,'AVAILABLE'),
('e-sp1','C1','C',1,'AVAILABLE'), ('e-sp1','C2','C',2,'AVAILABLE'), ('e-sp1','C3','C',3,'AVAILABLE'), ('e-sp1','C4','C',4,'AVAILABLE'), ('e-sp1','C5','C',5,'AVAILABLE');

-- e-sp2
INSERT INTO seats (event_id, seat_code, row_name, seat_number, status) VALUES
('e-sp2','A1','A',1,'AVAILABLE'), ('e-sp2','A2','A',2,'AVAILABLE'), ('e-sp2','A3','A',3,'AVAILABLE'), ('e-sp2','A4','A',4,'AVAILABLE'), ('e-sp2','A5','A',5,'AVAILABLE'),
('e-sp2','B1','B',1,'AVAILABLE'), ('e-sp2','B2','B',2,'AVAILABLE'), ('e-sp2','B3','B',3,'AVAILABLE'), ('e-sp2','B4','B',4,'AVAILABLE'), ('e-sp2','B5','B',5,'AVAILABLE');
