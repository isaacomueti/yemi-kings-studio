UPDATE public.app_settings SET hero_video_url='https://res.cloudinary.com/dm9k1oaik/video/upload/v1778147668/Copy_of_WorldCharming_2_a0o3bg.mp4' WHERE id=1;
DELETE FROM public.page_backgrounds WHERE page_slug='_default';
INSERT INTO public.page_backgrounds (page_slug, url, mode, display_order)
VALUES ('_default','https://res.cloudinary.com/dm9k1oaik/image/upload/v1778148395/PTP01402_iso6cm.jpg','static',0);