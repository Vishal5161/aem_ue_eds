/*
 * Get a row by index.
 */
function getRow(block, index) {
  return block.children[index] || null;
}

/*
 * Get plain text from a row.
 */
function getRowText(block, index) {
  return getRow(block, index)?.textContent?.trim() || '';
}

/*
 * Get HTML content from a row.
 */
function getRowHTML(block, index) {
  const row = getRow(block, index);
  const cell = row?.firstElementChild;

  return cell?.innerHTML?.trim() || '';
}

/*
 * Get link URL from a row.
 * Supports anchor elements and plain text URLs.
 */
function getRowLink(block, index) {
  const row = getRow(block, index);

  if (!row) return '';

  const link = row.querySelector('a');

  return link?.getAttribute('href')?.trim()
    || row.textContent.trim();
}

/*
 * Get image from a row.
 */
function getRowImage(block, index) {
  const row = getRow(block, index);
  const picture = row?.querySelector('picture');

  return picture?.cloneNode(true) || null;
}

/*
 * Create rich text content.
 */
function createContent(html, className) {
  if (!html) return null;

  const element = document.createElement('div');
  element.className = className;
  element.innerHTML = html;

  return element;
}

/*
 * Create CTA button.
 */
function createCTA(text, url) {
  if (!text?.trim() || !url?.trim()) {
    console.warn('Media Spotlight CTA missing:', {
      text,
      url,
    });

    return null;
  }

  const link = document.createElement('a');

  link.className = 'button media-spotlight-cta';
  link.href = url.trim();
  link.textContent = text.trim();

  return link;
}

/*
 * Create media container.
 */
function createMedia(picture, altText = '') {
  const media = document.createElement('div');

  media.className = 'media-spotlight-media';

  if (picture) {
    const image = picture.querySelector('img');

    if (image && altText) {
      image.alt = altText;
    }

    media.append(picture);
  }

  return media;
}

/*
 * Create heading and description container.
 */
function createCopy(heading, description) {
  const copy = document.createElement('div');

  copy.className = 'media-spotlight-copy';

  const headingElement = createContent(
    heading,
    'media-spotlight-heading',
  );

  const descriptionElement = createContent(
    description,
    'media-spotlight-description',
  );

  if (headingElement) {
    copy.append(headingElement);
  }

  if (descriptionElement) {
    copy.append(descriptionElement);
  }

  return copy;
}

/*
 * Render Image Showcase.
 */
function renderImageVariant(block, fields) {
  const layout = document.createElement('div');

  layout.className = 'media-spotlight-content';

  const media = createMedia(
    fields.image,
    fields.imageAlt,
  );

  const copy = createCopy(
    fields.imageHeading,
    fields.imageDescription,
  );

  const cta = createCTA(
    fields.imageCtaText,
    fields.imageCtaUrl,
  );

  if (cta) {
    copy.append(cta);
  }

  layout.append(media, copy);
  block.append(layout);
}

/*
 * Render Video Showcase.
 */
function renderVideoVariant(block, fields) {
  const layout = document.createElement('div');

  layout.className = 'media-spotlight-content';

  const media = document.createElement('div');

  media.className = 'media-spotlight-media';

  const videoUrl = fields.videoUrl?.trim();

  if (videoUrl) {
    const isDirectVideo = /\.mp4(?:$|\?)/i.test(videoUrl);

    if (isDirectVideo) {
      const video = document.createElement('video');

      video.className = 'media-spotlight-player';
      video.controls = true;
      video.playsInline = true;
      video.preload = 'metadata';

      const poster = fields.posterImage?.querySelector('img');

      if (poster?.src) {
        video.poster = poster.src;
      }

      const source = document.createElement('source');

      source.src = videoUrl;
      source.type = 'video/mp4';

      video.append(source);
      media.append(video);
    } else {
      const iframe = document.createElement('iframe');

      iframe.className = 'media-spotlight-iframe';
      iframe.src = videoUrl;
      iframe.title = 'Media Spotlight Video';
      iframe.allow = 'fullscreen; picture-in-picture';
      iframe.allowFullscreen = true;
      iframe.loading = 'lazy';

      media.append(iframe);
    }
  } else if (fields.posterImage) {
    media.append(fields.posterImage);
  }

  const copy = createCopy(
    fields.videoHeading,
    fields.videoDescription,
  );

  if (fields.playButtonLabel && videoUrl) {
    const link = document.createElement('a');

    link.className = 'media-spotlight-play';
    link.href = videoUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = fields.playButtonLabel;

    copy.append(link);
  }

  layout.append(media, copy);
  block.append(layout);
}

/*
 * Render Text Banner.
 */
function renderBannerVariant(block, fields) {
  const content = document.createElement('div');

  content.className = 'media-spotlight-banner-content';

  const heading = createContent(
    fields.bannerHeading,
    'media-spotlight-heading',
  );

  const description = createContent(
    fields.bannerDescription,
    'media-spotlight-description',
  );

  if (heading) {
    content.append(heading);
  }

  if (description) {
    content.append(description);
  }

  const cta = createCTA(
    fields.bannerCtaText,
    fields.bannerCtaUrl,
  );

  if (cta) {
    content.append(cta);
  }

  block.append(content);
}

/*
 * Main decoration function.
 */
export default function decorate(block) {
  // Read the selected variant.
  const variant = getRowText(block, 0).toLowerCase() || 'image';

  // Extract all authored fields before removing original rows.
  const fields = {
    // Image fields.
    image: getRowImage(block, 1),
    imageHeading: getRowHTML(block, 2),
    imageDescription: getRowHTML(block, 3),
    imageCtaText: getRowText(block, 4),
    imageCtaUrl: getRowLink(block, 5),

    // Video fields.
    videoUrl: getRowLink(block, 6) || getRowText(block, 6),
    posterImage: getRowImage(block, 7),
    videoHeading: getRowHTML(block, 8),
    videoDescription: getRowHTML(block, 9),
    playButtonLabel: getRowText(block, 10),

    // Banner fields.
    bannerHeading: getRowHTML(block, 11),
    bannerDescription: getRowHTML(block, 12),
    bannerCtaText: getRowText(block, 13),
    bannerCtaUrl: getRowLink(block, 14),

    // Shared field.
    backgroundColor: getRowText(block, 15).toLowerCase(),
  };

  // Debug banner CTA values.
  console.log('Banner CTA Debug:', {
    variant,
    bannerCtaText: fields.bannerCtaText,
    bannerCtaUrl: fields.bannerCtaUrl,
  });

  // Remove original authored rows.
  block.replaceChildren();

  // Apply block and variant classes.
  block.classList.add('media-spotlight', `variant-${variant}`);

  // Apply selected background color.
  if (fields.backgroundColor) {
    block.classList.add(`bg-${fields.backgroundColor}`);
  }

  // Render selected variant.
  switch (variant) {
    case 'image':
      renderImageVariant(block, fields);
      break;

    case 'video':
      renderVideoVariant(block, fields);
      break;

    case 'banner':
      renderBannerVariant(block, fields);
      break;

    default:
      block.textContent = `Unsupported Media Spotlight variant: ${variant}`;
  }
}
