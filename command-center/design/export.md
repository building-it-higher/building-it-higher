# Portable public export

A versioned JSON envelope contains public proposal IDs, source observations, published revisions and the public rules history. Each revision includes its source hash, content hash and role attribution. The envelope carries a SHA-256 checksum calculated on canonical JSON. Restore validates schema, references and hashes before replacing an empty destination. A changed checksum detects damage. Authentication of backups depends on trusted custody. Drafts, local preferences, credentials and private operator queues stay outside the export.
