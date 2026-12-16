-- Run manually in the Supabase SQL Editor.
-- Rename only the previous default labels. Preserve edited copy and all long text.
begin;
update public.award_site_content
set label=case when label='A different measure' then 'About' else label end,
    headline=case when headline='A different measure.' then 'About.' else headline end,
    updated_at=now()
where locale='en' and content_key='light_home_institute_introduction'
  and (label='A different measure' or headline='A different measure.');

update public.award_site_content
set headline='Acknowledgement',updated_at=now()
where locale='en' and content_key='light_home_action_institute_acknowledgements'
  and headline='Explore the acknowledgements';
commit;

-- Read-only verification.
select content_key,label,headline,length(coalesce(body,'')) as text_characters
from public.award_site_content
where locale='en' and content_key in
 ('light_home_institute_introduction','light_home_action_institute_acknowledgements');
