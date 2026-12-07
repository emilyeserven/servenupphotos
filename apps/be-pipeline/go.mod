module github.com/emilyeserven/servenupphotos/apps/be-pipeline

go 1.26.0

require github.com/barasher/go-exiftool v1.10.0

require (
	github.com/aws/aws-sdk-go-v2 v1.49.0
	github.com/aws/aws-sdk-go-v2/credentials v1.21.7
	github.com/aws/aws-sdk-go-v2/service/s3 v1.117.1
	github.com/aws/smithy-go v1.28.11
	github.com/disintegration/imaging v1.6.2
	github.com/emilyeserven/servenupphotos/plugins/album-layouts/be-pipeline v0.0.0-20261207162009-4c048da5e284
	github.com/emilyeserven/servenupphotos/plugins/albums/be-pipeline v0.0.0-20261207162009-4c048da5e284
	github.com/emilyeserven/servenupphotos/plugins/analytics/be-pipeline v0.0.0-20261207162009-4c048da5e284
	github.com/emilyeserven/servenupphotos/plugins/bio/be-pipeline v0.0.0-20261206223322-1881308bcce9
	github.com/emilyeserven/servenupphotos/plugins/books/be-pipeline v0.0.0-20261207162009-4c048da5e284
	github.com/emilyeserven/servenupphotos/plugins/camera-overrides/be-pipeline v0.0.0-20261207162009-4c048da5e284
	github.com/emilyeserven/servenupphotos/plugins/captions/be-pipeline v0.0.0-20261207162009-4c048da5e284
	github.com/emilyeserven/servenupphotos/plugins/changelog/be-pipeline v0.0.0-20261207162009-4c048da5e284
	github.com/emilyeserven/servenupphotos/plugins/color/be-pipeline v0.0.0-20261207162009-4c048da5e284
	github.com/emilyeserven/servenupphotos/plugins/compare/be-pipeline v0.0.0-20261207162009-4c048da5e284
	github.com/emilyeserven/servenupphotos/plugins/face-pixelation/be-pipeline v0.0.0-20261207162009-4c048da5e284
	github.com/emilyeserven/servenupphotos/plugins/gear-photos/be-pipeline v0.0.0-20261207162009-4c048da5e284
	github.com/emilyeserven/servenupphotos/plugins/genres/be-pipeline v0.0.0-20261207162009-4c048da5e284
	github.com/emilyeserven/servenupphotos/plugins/graph/be-pipeline v0.0.0-20261207162009-4c048da5e284
	github.com/emilyeserven/servenupphotos/plugins/grid/be-pipeline v0.0.0-20261207162009-4c048da5e284
	github.com/emilyeserven/servenupphotos/plugins/hermes/be-pipeline v0.0.0-20261207162009-4c048da5e284
	github.com/emilyeserven/servenupphotos/plugins/instagram/be-pipeline v0.0.0-20261207162009-4c048da5e284
	github.com/emilyeserven/servenupphotos/plugins/lenses/be-pipeline v0.0.0-20261207162009-4c048da5e284
	github.com/emilyeserven/servenupphotos/plugins/lightroom-albums/be-pipeline v0.0.0-20261207162009-4c048da5e284
	github.com/emilyeserven/servenupphotos/plugins/likes/be-pipeline v0.0.0-20261207162009-4c048da5e284
	github.com/emilyeserven/servenupphotos/plugins/localizations/be-pipeline v0.0.0-20261207162009-4c048da5e284
	github.com/emilyeserven/servenupphotos/plugins/lucky/be-pipeline v0.0.0-20261207162009-4c048da5e284
	github.com/emilyeserven/servenupphotos/plugins/maps/be-pipeline v0.0.0-20261207162009-4c048da5e284
	github.com/emilyeserven/servenupphotos/plugins/metadata-groups/be-pipeline v0.0.0-20261207162009-4c048da5e284
	github.com/emilyeserven/servenupphotos/plugins/photo-sets/be-pipeline v0.0.0-20261207162009-4c048da5e284
	github.com/emilyeserven/servenupphotos/plugins/places/be-pipeline v0.0.0-20261207162009-4c048da5e284
	github.com/emilyeserven/servenupphotos/plugins/post-to-instagram/be-pipeline v0.0.0-20261207162009-4c048da5e284
	github.com/emilyeserven/servenupphotos/plugins/printing/be-pipeline v0.0.0-20261207162009-4c048da5e284
	github.com/emilyeserven/servenupphotos/plugins/quality-check/be-pipeline v0.0.0-20261207162009-4c048da5e284
	github.com/emilyeserven/servenupphotos/plugins/raw-vs-edited/be-pipeline v0.0.0-20261207162009-4c048da5e284
	github.com/emilyeserven/servenupphotos/plugins/related-photos/be-pipeline v0.0.0-20261207162009-4c048da5e284
	github.com/emilyeserven/servenupphotos/plugins/site-spotlight/be-pipeline v0.0.0-20261207162009-4c048da5e284
	github.com/emilyeserven/servenupphotos/plugins/smart-albums/be-pipeline v0.0.0-20261207162009-4c048da5e284
	github.com/emilyeserven/servenupphotos/plugins/stats/be-pipeline v0.0.0-20261207162009-4c048da5e284
	github.com/emilyeserven/servenupphotos/plugins/tags/be-pipeline v0.0.0-20261207162009-4c048da5e284
	github.com/emilyeserven/servenupphotos/plugins/timeline/be-pipeline v0.0.0-20261207162009-4c048da5e284
	github.com/emilyeserven/servenupphotos/plugins/trips/be-pipeline v0.0.0-20261207162009-4c048da5e284
	github.com/gen2brain/avif v0.6.0
	github.com/gen2brain/webp v0.6.4
	github.com/lucasb-eyer/go-colorful v1.4.1
	golang.org/x/image v0.48.0
)

require (
	github.com/DataDog/czlib v0.0.0-20240814115052-86a9592b3985 // indirect
	github.com/aws/aws-sdk-go-v2/aws/protocol/eventstream v1.7.29 // indirect
	github.com/aws/aws-sdk-go-v2/internal/configsources v1.5.15 // indirect
	github.com/aws/aws-sdk-go-v2/internal/endpoints/v2 v2.8.15 // indirect
	github.com/aws/aws-sdk-go-v2/internal/v4a v1.5.15 // indirect
	github.com/aws/aws-sdk-go-v2/service/internal/accept-encoding v1.13.27 // indirect
	github.com/aws/aws-sdk-go-v2/service/internal/checksum v1.11.16 // indirect
	github.com/aws/aws-sdk-go-v2/service/internal/presigned-url v1.14.15 // indirect
	github.com/aws/aws-sdk-go-v2/service/internal/s3shared v1.20.15 // indirect
	github.com/chromedp/cdproto v0.161.1 // indirect
	github.com/chromedp/chromedp v0.24.3 // indirect
	github.com/ebitengine/purego v0.10.1 // indirect
	github.com/esimov/pigo v1.4.6 // indirect
	github.com/go-json-experiment/json v0.0.0-20260213210345-44df1a37e875 // indirect
	github.com/paulmach/orb v0.12.0 // indirect
	github.com/paulmach/osm v0.9.0 // indirect
	github.com/paulmach/protoscan v0.2.1 // indirect
	github.com/tetratelabs/wazero v1.12.0 // indirect
	go.mongodb.org/mongo-driver v1.17.4 // indirect
	golang.org/x/sys v0.50.0 // indirect
	golang.org/x/text v0.44.0 // indirect
	google.golang.org/protobuf v1.36.10 // indirect
)
