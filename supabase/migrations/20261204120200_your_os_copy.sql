begin;
insert into public.award_site_content(content_key,locale,section,label,headline,subheadline,body,display_order,is_active) values
('your_os_intro','en','your_os','YourOS · Based on WorldOS','What do you want to be known for?','Create your identity','Four simple questions. Three possible identities. A starting point for the choices you make next.',800,true),
('your_os_identity','en','your_os','WorldOS','Identity',null,'Who you want to be.',801,true),
('your_os_choices','en','your_os','WorldOS','Choices',null,'Decisions that make it real.',802,true),
('your_os_speed','en','your_os','WorldOS','Speed',null,'Turn intention into action and learn.',803,true),
('your_os_question_1','en','your_os','Question 1','Is this about you or your organization?',null,'Individual or organization.',811,true),
('your_os_question_2','en','your_os','Question 2','What do you do?',null,'Name the product, explain the service, or name the level of authority.',812,true),
('your_os_question_3','en','your_os','Question 3','What makes you special?',null,'A few words are enough.',813,true),
('your_os_question_4','en','your_os','Question 4','What are you most proud of?',null,'One example is enough.',814,true)
on conflict(content_key,locale) do nothing;
commit;
