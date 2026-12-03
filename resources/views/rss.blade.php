<?php echo '<?xml version="1.0" encoding="UTF-8"?>'; ?>
<rss version="2.0">
    <channel>
        <title>{{ $siteName }}</title>
        <link>{{ $canonical }}</link>
        <description>{{ $siteDescription }}</description>
        <language>en-us</language>
@foreach ($episodes as $episode)
        <item>
            <title><![CDATA[{{ $episode->title }}]]></title>
            <link>{{ $canonical }}/episodes/{{ $episode->slug }}</link>
            <guid isPermaLink="true">{{ $canonical }}/episodes/{{ $episode->slug }}</guid>
            @if ($episode->published_at)
            <pubDate>{{ $episode->published_at->toRfc2822String() }}</pubDate>
            @endif
            @if ($episode->summary)
            <description><![CDATA[{{ $episode->summary }}]]></description>
            @endif
        </item>
@endforeach
    </channel>
</rss>