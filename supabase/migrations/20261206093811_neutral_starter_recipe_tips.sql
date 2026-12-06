-- Shared starter recipes: drop personal medical notes (doctor approval for
-- legumes, uric acid) and a personal 'university lunch' note from catalog tips.
-- Cooking and portion advice stays. Only catalog rows still holding the old
-- text change, so replaying this is safe.
update public.recipes set tip_en = 'One portion = one bowl (a quarter of the pot).'
where slug = 'starter-b06' and owner_id is null and tip_en = 'Legumes: only if your doctor allows them. One portion = one bowl (a quarter of the pot).';
update public.recipes set tip_fa = 'یک سهم = یک کاسه (یک چهارم قابلمه).'
where slug = 'starter-b06' and owner_id is null and tip_fa = 'حبوبات: فقط اگر پزشک اجازه داد. یک سهم = یک کاسه (یک چهارم قابلمه).';
update public.recipes set tip_en = 'Made with low-fat yogurt, this stays a light side.'
where slug = 'starter-k02' and owner_id is null and tip_en = 'Low-fat dairy is a good choice for people watching uric acid.';
update public.recipes set tip_fa = 'با ماست کم‌چرب، این پیش‌غذا سبک می‌ماند.'
where slug = 'starter-k02' and owner_id is null and tip_fa = 'لبنیات کم‌چرب برای اسید اوریک مفید است.';
update public.recipes set tip_en = 'Meat-free; good for days when you have already had more protein.'
where slug = 'starter-m09' and owner_id is null and tip_en = 'Meat-free; good for days when you have already had more protein. Legumes only with your doctor''s approval.';
update public.recipes set tip_fa = 'بدون گوشت است؛ برای روزهایی که پروتئین بیشتری خورده‌اید مناسب است.'
where slug = 'starter-m09' and owner_id is null and tip_fa = 'بدون گوشت است؛ برای روزهایی که پروتئین بیشتری خورده‌اید مناسب است. حبوبات فقط با اجازه پزشک.';
update public.recipes set tip_fa = 'یک سهم = ۳ کتلت. سرد هم برای ناهار بیرون از خانه خوب است.'
where slug = 'starter-n10' and owner_id is null and tip_fa = 'یک سهم = ۳ کتلت. سرد هم برای ناهار دانشگاه خوب است.';
update public.recipes set tip_en = 'Kashk is salty; don''t add salt to the ash.'
where slug = 'starter-s02' and owner_id is null and tip_en = 'Legumes only with your doctor''s approval. Kashk is salty; don''t add salt to the ash.';
update public.recipes set tip_fa = 'کشک شور است؛ به آش نمک نزنید.'
where slug = 'starter-s02' and owner_id is null and tip_fa = 'حبوبات فقط با اجازه پزشک. کشک شور است؛ به آش نمک نزنید.';
