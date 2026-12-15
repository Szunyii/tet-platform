-- Az admin (admin@niu.hu) megjelenített neve Sipos Katalin helyett Dr. Horváth Péter; a névpillanatképek is (az updated_at nem változik).
UPDATE `user` SET `name` = 'Dr. Horváth Péter' WHERE `email` = 'admin@niu.hu' AND `name` = 'Sipos Katalin';
--> statement-breakpoint
UPDATE `riport` SET `intezkedes_szerzo_nev` = 'Dr. Horváth Péter' WHERE `intezkedes_szerzo_nev` = 'Sipos Katalin';
--> statement-breakpoint
UPDATE `ticket_uzenet` SET `szerzo_nev` = 'Dr. Horváth Péter' WHERE `szerzo_nev` = 'Sipos Katalin';
--> statement-breakpoint
UPDATE `attase_ertekeles` SET `ertekelo_nev` = 'Dr. Horváth Péter' WHERE `ertekelo_nev` = 'Sipos Katalin';
--> statement-breakpoint
UPDATE `ertekelesi_idoszak` SET `lezarta_nev` = 'Dr. Horváth Péter' WHERE `lezarta_nev` = 'Sipos Katalin';
--> statement-breakpoint
UPDATE `szempont_minosites` SET `ertekelo_nev` = 'Dr. Horváth Péter' WHERE `ertekelo_nev` = 'Sipos Katalin';
--> statement-breakpoint
UPDATE `eredmeny` SET `kifogas_szerzo_nev` = 'Dr. Horváth Péter' WHERE `kifogas_szerzo_nev` = 'Sipos Katalin';
--> statement-breakpoint
UPDATE `tevekenyseg` SET `kifogas_szerzo_nev` = 'Dr. Horváth Péter' WHERE `kifogas_szerzo_nev` = 'Sipos Katalin';
--> statement-breakpoint
UPDATE `eredmeny_esemeny` SET `szerzo_nev` = 'Dr. Horváth Péter' WHERE `szerzo_nev` = 'Sipos Katalin';
--> statement-breakpoint
UPDATE `munkaterv` SET `jovahagyta_nev` = 'Dr. Horváth Péter' WHERE `jovahagyta_nev` = 'Sipos Katalin';
--> statement-breakpoint
UPDATE `munkaterv_cel` SET `allapot_modositotta_nev` = 'Dr. Horváth Péter' WHERE `allapot_modositotta_nev` = 'Sipos Katalin';
--> statement-breakpoint
UPDATE `munkaterv_ev` SET `kozzetette_nev` = 'Dr. Horváth Péter' WHERE `kozzetette_nev` = 'Sipos Katalin';
--> statement-breakpoint
UPDATE `riport_minosites` SET `szerzo_nev` = 'Dr. Horváth Péter' WHERE `szerzo_nev` = 'Sipos Katalin';
