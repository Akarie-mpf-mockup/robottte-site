-- actions
SELECT CASE WHEN h.created_at >= '2026-07-20 15:00:00' THEN 'recent3m' ELSE 'prior9m' END period,h.is_finished,h.finished_status,h.action_status,COUNT(*) n,COUNT(DISTINCT s.id) seekers FROM directtalk_seeker s JOIN directtalk_recruitmentflowactionhistory h ON h.seeker_id=s.id WHERE s.`group`='1dad12e572955a7fc7fbb820a0b30a79' AND s.is_delete_apply=0 AND s.is_subscribe=1 AND h.created_at >= '2025-10-20 15:00:00' AND h.created_at < '2026-10-21 15:00:00' GROUP BY period,h.is_finished,h.finished_status,h.action_status;

-- autoflow
SELECT timing,type,COUNT(*) n FROM directtalk_autoflow WHERE company_id=59 GROUP BY timing,type;

-- availability
SELECT is_active,COUNT(*) n,SUM(booked_count) booked_count FROM schedule_availability_link WHERE company_id=59 GROUP BY is_active;

-- bookings
SELECT CASE WHEN h.created_at >= '2026-07-20 15:00:00' THEN 'recent3m' ELSE 'prior9m' END period,h.status,h.from_availability_link,COUNT(*) n,COUNT(DISTINCT s.id) seekers FROM directtalk_seeker s JOIN schedule_eventfromscenario h ON h.seeker_id=s.id WHERE s.`group`='1dad12e572955a7fc7fbb820a0b30a79' AND s.is_delete_apply=0 AND s.is_subscribe=1 AND h.created_at >= '2025-10-20 15:00:00' AND h.created_at < '2026-10-21 15:00:00' GROUP BY period,h.status,h.from_availability_link;

-- company_columns
SELECT id,name,template_type,type_for_custom_column,is_delete,is_disabled FROM users_companycolumnsetting WHERE company_id=59 ORDER BY id;

-- company_flow
SELECT f.id flow_id,f.name flow,st.id stage_id,st.name stage,st.is_delete_apply,ss.id status_id,ss.name status,ss.is_delete_apply status_deleted FROM users_recruitmentflow f LEFT JOIN users_recruitmentflowstage st ON st.recruitment_flow_id=f.id LEFT JOIN users_recruitmentflowstatus ss ON ss.recruitment_flow_stage_id=st.id WHERE f.company_id=59 ORDER BY st.order,ss.order;

-- cost_routes
SELECT CASE WHEN s.subscribe_date >= '2026-07-20 15:00:00' THEN 'recent3m' ELSE 'prior9m' END period,s.recruitment_flow_stage_id stage_id,s.media_type,COALESCE(r.content,'未入力') input_route,c.content cost_input,COUNT(DISTINCT s.id) n FROM directtalk_seeker s JOIN directtalk_seeker_custom l ON l.seeker_id=s.id JOIN directtalk_seekercustomcolumns c ON c.id=l.seekercustomcolumns_id LEFT JOIN directtalk_seeker_custom rl ON rl.seeker_id=s.id LEFT JOIN directtalk_seekercustomcolumns r ON r.id=rl.seekercustomcolumns_id AND r.column_id=1031 WHERE s.`group`='1dad12e572955a7fc7fbb820a0b30a79' AND s.is_delete_apply=0 AND s.is_subscribe=1 AND s.subscribe_date >= '2025-10-20 15:00:00' AND s.subscribe_date < '2026-10-21 15:00:00' AND c.column_id=1035 AND r.column_id=1031 GROUP BY period,stage_id,s.media_type,r.content,c.content;

-- custom_coverage
SELECT c.column_id,c.name,COUNT(*) rows_n,COUNT(DISTINCT s.id) seekers_n,SUM(c.content IS NOT NULL AND TRIM(c.content)<>'') nonempty FROM directtalk_seeker s JOIN directtalk_seeker_custom l ON l.seeker_id=s.id JOIN directtalk_seekercustomcolumns c ON c.id=l.seekercustomcolumns_id WHERE s.`group`='1dad12e572955a7fc7fbb820a0b30a79' AND s.is_delete_apply=0 AND s.is_subscribe=1 AND s.subscribe_date >= '2025-10-20 15:00:00' AND s.subscribe_date < '2026-10-21 15:00:00' AND c.column_id IN (1035,6828,6161) GROUP BY c.column_id,c.name;

-- custom_media
SELECT CASE WHEN s.subscribe_date >= '2026-07-20 15:00:00' THEN 'recent3m' ELSE 'prior9m' END period,s.media_type,c.column_id,c.name,c.content,COUNT(DISTINCT s.id) n FROM directtalk_seeker s JOIN directtalk_seeker_custom l ON l.seeker_id=s.id JOIN directtalk_seekercustomcolumns c ON c.id=l.seekercustomcolumns_id WHERE s.`group`='1dad12e572955a7fc7fbb820a0b30a79' AND s.is_delete_apply=0 AND s.is_subscribe=1 AND s.subscribe_date >= '2025-10-20 15:00:00' AND s.subscribe_date < '2026-10-21 15:00:00' AND c.column_id IN (1030,1031) GROUP BY period,s.media_type,c.column_id,c.name,c.content;

-- email_company
SELECT CASE WHEN created_at >= '2026-07-20 15:00:00' THEN 'recent3m' ELSE 'prior9m' END period,is_received,from_scenario,is_deliver,delivery_status,COUNT(*) n,COUNT(DISTINCT seeker_id) seekers FROM directtalk_emaillog WHERE company_id=59 AND created_at >= '2025-10-20 15:00:00' AND created_at < '2026-10-21 15:00:00' GROUP BY period,is_received,from_scenario,is_deliver,delivery_status;

-- email_seeker
SELECT CASE WHEN h.created_at >= '2026-07-20 15:00:00' THEN 'recent3m' ELSE 'prior9m' END period,h.is_received,h.from_scenario,(h.company_id IS NULL) null_company,COUNT(*) n,COUNT(DISTINCT s.id) seekers FROM directtalk_seeker s JOIN directtalk_emaillog h ON h.seeker_id=s.id WHERE s.`group`='1dad12e572955a7fc7fbb820a0b30a79' AND s.is_delete_apply=0 AND s.is_subscribe=1 AND h.created_at >= '2025-10-20 15:00:00' AND h.created_at < '2026-10-21 15:00:00' GROUP BY period,h.is_received,h.from_scenario,null_company;

-- fees
SELECT CASE WHEN s.subscribe_date >= '2026-07-20 15:00:00' THEN 'recent3m' ELSE 'prior9m' END period,s.media_type,s.recruitment_flow_stage_id stage_id,c.content cost_input,COUNT(DISTINCT s.id) n FROM directtalk_seeker s JOIN directtalk_seeker_custom l ON l.seeker_id=s.id JOIN directtalk_seekercustomcolumns c ON c.id=l.seekercustomcolumns_id WHERE s.`group`='1dad12e572955a7fc7fbb820a0b30a79' AND s.is_delete_apply=0 AND s.is_subscribe=1 AND s.subscribe_date >= '2025-10-20 15:00:00' AND s.subscribe_date < '2026-10-21 15:00:00' AND c.column_id=1035 GROUP BY period,s.media_type,stage_id,c.content;

-- interview_coverage
SELECT CASE WHEN h.created_at >= '2026-07-20 15:00:00' THEN 'recent3m' ELSE 'prior9m' END period,(NULLIF(TRIM(h.interview_start),'') IS NOT NULL) has_date,COUNT(*) n,COUNT(DISTINCT s.id) seekers FROM directtalk_seeker s JOIN directtalk_interviewhistory h ON h.seeker_id=s.id WHERE s.`group`='1dad12e572955a7fc7fbb820a0b30a79' AND s.is_delete_apply=0 AND s.is_subscribe=1 AND h.created_at >= '2025-10-20 15:00:00' AND h.created_at < '2026-10-21 15:00:00' GROUP BY period,has_date;

-- media_master
SELECT id,media_id,media_name FROM recruitment_media_recruitmentmedia ORDER BY media_id;

-- meeting_deltas
SELECT CASE WHEN s.subscribe_date >= '2026-07-20 15:00:00' THEN 'recent3m' ELSE 'prior9m' END period,s.media_type,s.recruitment_flow_stage_id stage_id,s.is_archive,DATEDIFF(STR_TO_DATE(c.content,'%Y-%m-%d'),DATE(DATE_ADD(s.subscribe_date,INTERVAL 9 HOUR))) calendar_days,CASE WHEN c.content < '2026-10-22' THEN 'on_or_before_end' ELSE 'after_end' END scheduled_date_position,COUNT(DISTINCT s.id) n FROM directtalk_seeker s JOIN directtalk_seeker_custom l ON l.seeker_id=s.id JOIN directtalk_seekercustomcolumns c ON c.id=l.seekercustomcolumns_id WHERE s.`group`='1dad12e572955a7fc7fbb820a0b30a79' AND s.is_delete_apply=0 AND s.is_subscribe=1 AND s.subscribe_date >= '2025-10-20 15:00:00' AND s.subscribe_date < '2026-10-21 15:00:00' AND c.column_id=6828 GROUP BY period,s.media_type,stage_id,s.is_archive,calendar_days,scheduled_date_position;

-- meeting_formats
SELECT c.column_id,CASE WHEN c.content REGEXP '^[0-9]{4}-[0-9]{2}-[0-9]{2}T' THEN 'iso' WHEN c.content REGEXP '^[0-9]{4}/[0-9]{1,2}/[0-9]{1,2}' THEN 'slash' WHEN c.content REGEXP '^[0-9]{4}-[0-9]{2}-[0-9]{2}' THEN 'dash' ELSE 'other' END format_type,CHAR_LENGTH(c.content) len,COUNT(*) n FROM directtalk_seeker s JOIN directtalk_seeker_custom l ON l.seeker_id=s.id JOIN directtalk_seekercustomcolumns c ON c.id=l.seekercustomcolumns_id WHERE s.`group`='1dad12e572955a7fc7fbb820a0b30a79' AND s.is_delete_apply=0 AND s.is_subscribe=1 AND s.subscribe_date >= '2025-10-20 15:00:00' AND s.subscribe_date < '2026-10-21 15:00:00' AND c.column_id IN (6828,6161) GROUP BY c.column_id,format_type,len;

-- quality_active
SELECT CASE WHEN s.subscribe_date >= '2026-07-20 15:00:00' THEN 'recent3m' ELSE 'prior9m' END period,s.is_archive,COUNT(*) n,SUM(s.applicant_id IS NULL OR s.applicant_id=0) missing_applicant_id,COUNT(DISTINCT NULLIF(s.applicant_id,0)) distinct_applicant_ids FROM directtalk_seeker s WHERE s.`group`='1dad12e572955a7fc7fbb820a0b30a79' AND s.is_delete_apply=0 AND s.is_subscribe=1 AND s.subscribe_date >= '2025-10-20 15:00:00' AND s.subscribe_date < '2026-10-21 15:00:00' GROUP BY period,s.is_archive;

-- quality_all
SELECT COUNT(*) n,COUNT(DISTINCT NULLIF(s.applicant_id,0)) distinct_applicant_ids,SUM(s.is_archive) archived,SUM(s.recruitment_flow_status_id IS NOT NULL) with_status FROM directtalk_seeker s WHERE s.`group`='1dad12e572955a7fc7fbb820a0b30a79' AND s.is_delete_apply=0 AND s.is_subscribe=1 AND s.subscribe_date >= '2025-10-20 15:00:00' AND s.subscribe_date < '2026-10-21 15:00:00';

-- quality_deleted
SELECT COUNT(*) n FROM directtalk_seeker s WHERE s.`group`='1dad12e572955a7fc7fbb820a0b30a79' AND s.is_subscribe=1 AND s.is_delete_apply=1 AND s.subscribe_date >= '2025-10-20 15:00:00' AND s.subscribe_date < '2026-10-21 15:00:00';

-- route_stages
SELECT period,media_type,stage_id,is_archive,input_route,COUNT(*) n FROM (SELECT CASE WHEN s.subscribe_date >= '2026-07-20 15:00:00' THEN 'recent3m' ELSE 'prior9m' END period,s.media_type,s.recruitment_flow_stage_id stage_id,s.is_archive,COALESCE(MAX(CASE WHEN c.column_id=1031 THEN c.content END),'未入力') input_route,COUNT(*) dummy FROM directtalk_seeker s LEFT JOIN directtalk_seeker_custom l ON l.seeker_id=s.id LEFT JOIN directtalk_seekercustomcolumns c ON c.id=l.seekercustomcolumns_id AND c.column_id=1031 WHERE s.`group`='1dad12e572955a7fc7fbb820a0b30a79' AND s.is_delete_apply=0 AND s.is_subscribe=1 AND s.subscribe_date >= '2025-10-20 15:00:00' AND s.subscribe_date < '2026-10-21 15:00:00' GROUP BY period,s.media_type,stage_id,s.is_archive,s.id) t GROUP BY period,media_type,stage_id,is_archive,input_route;

-- sms_company
SELECT CASE WHEN created_at >= '2026-07-20 15:00:00' THEN 'recent3m' ELSE 'prior9m' END period,is_receive,from_scenario,delivery_status,COUNT(*) n,COUNT(DISTINCT seeker_id) seekers FROM directtalk_smslog WHERE company_id=59 AND created_at >= '2025-10-20 15:00:00' AND created_at < '2026-10-21 15:00:00' GROUP BY period,is_receive,from_scenario,delivery_status;

-- sms_seeker
SELECT CASE WHEN h.created_at >= '2026-07-20 15:00:00' THEN 'recent3m' ELSE 'prior9m' END period,h.is_receive,h.from_scenario,(h.company_id IS NULL) null_company,COUNT(*) n,COUNT(DISTINCT s.id) seekers FROM directtalk_seeker s JOIN directtalk_smslog h ON h.seeker_id=s.id WHERE s.`group`='1dad12e572955a7fc7fbb820a0b30a79' AND s.is_delete_apply=0 AND s.is_subscribe=1 AND h.created_at >= '2025-10-20 15:00:00' AND h.created_at < '2026-10-21 15:00:00' GROUP BY period,h.is_receive,h.from_scenario,null_company;

-- stages
SELECT CASE WHEN s.subscribe_date >= '2026-07-20 15:00:00' THEN 'recent3m' ELSE 'prior9m' END period,s.media_type,s.recruitment_flow_stage_id stage_id,st.name stage,s.is_archive,COUNT(*) n FROM directtalk_seeker s LEFT JOIN users_recruitmentflowstage st ON st.id=s.recruitment_flow_stage_id WHERE s.`group`='1dad12e572955a7fc7fbb820a0b30a79' AND s.is_delete_apply=0 AND s.is_subscribe=1 AND s.subscribe_date >= '2025-10-20 15:00:00' AND s.subscribe_date < '2026-10-21 15:00:00' GROUP BY period,s.media_type,stage_id,st.name,s.is_archive;
