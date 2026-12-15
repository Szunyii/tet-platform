-- Az admin (Dr. Horváth Péter) belépő e-mail címe admin@niu.hu helyett admin@ttm.hu (az updated_at nem változik; a credential-fiók account_id-ja a user id, nem az e-mail).
UPDATE `user` SET `email` = 'admin@ttm.hu' WHERE `email` = 'admin@niu.hu' AND NOT EXISTS (SELECT 1 FROM `user` WHERE `email` = 'admin@ttm.hu');
