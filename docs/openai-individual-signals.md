# Refresh the OpenAI Individual Signals snapshots

Get the CSV bundle from https://openai.com/signals/data/ (CC BY 4.0).
For the v3.0 bundle with publisher citation date October 26, 2026:

    npm run build:openai-signals -- path/to/data-download-csv.zip --release-date 2026-10-26
    npm run build:openai-signals -- path/to/data-download-csv.zip --release-date 2026-10-26 --check

For a new release, review its schema/dictionary and update the version and
validation rules as needed rather than stamping new coverage onto old rows.
The two JSON snapshots contain the archive checksum. U.S. rows only. The
monthly series is the share of all sampled individual U.S. messages; the
quarterly activity distribution is among work-related messages. The activity
display groups intermediate O*NET codes to their generalized activity and
keeps the publisher’s Other IWA category separate. It does not renormalize
rounded shares. State ranks and topics must cover the same quarter. The
state layer’s color index represents ranks, never gaps in volume.

The original annual-map builder is retained for history only. Do not run it
to produce the live state snapshot. The legacy occupation overlap artifact
remains for reproducibility and is not updated or interpreted as deployment.
