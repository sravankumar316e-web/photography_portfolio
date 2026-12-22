-- Increase public web-derivative uploads from 10 MiB to 15 MiB.
update storage.buckets
set file_size_limit = 15728640
where id = 'portfolio-public';
