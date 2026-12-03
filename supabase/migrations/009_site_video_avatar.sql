-- 009: vídeo de apresentação e imagem de perfil da marca, enviados pelo painel admin.
-- O bucket site-media passa a aceitar vídeo MP4 (até 50 MB). Só o admin envia (política da 005 continua valendo).
update storage.buckets
set file_size_limit = 52428800,
    allowed_mime_types = array['image/png', 'image/jpeg', 'image/webp', 'video/mp4']
where id = 'site-media';
