
export default function decorate(block) {
  // Read the selected variant.
  const variant = getRowText(block, 0).toLowerCase() || 'image';

  // Extract all authored values before removing the original rows.
  const fields = {
    // Image variant
    image: getRowImage(block, 1),
    imageAlt: getRowText(block, 2),
    imageHeading: getRowHTML(block, 3),
    imageDescription: getRowHTML(block, 4),
    imageCtaText: getRowText(block, 5),
    imageCtaUrl: getRowLink(block, 6) || getRowText(block, 6),

    // Video variant
    videoUrl: getRowText(block, 7),
    posterImage: getRowImage(block, 8),
    videoHeading: getRowHTML(block, 9),
    videoDescription: getRowHTML(block, 10),
    playButtonLabel: getRowText(block, 11),

    // Banner variant
    bannerHeading: getRowHTML(block, 12),
    bannerDescription: getRowHTML(block, 13),
    bannerCtaText: getRowText(block, 14),
    bannerCtaUrl: getRowLink(block, 15) || getRowText(block, 15),

    // Shared background color
    backgroundColor: getRowText(block, 16).toLowerCase(),
  };

  // Remove original authored rows after extracting values.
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

// Get a row by index.
function getRow(block, index) {
  return block.children[index] || null;
}

// Get plain text from a row.
function getRowText(block, index) {
  return getRow(block, index)?.textContent?.trim() || '';
}

// Get HTML content from a row.
function getRowHTML(block, index) {
  const row = getRow(block, index);
  const cell = row?.firstElementChild;

  return cell?.innerHTML?.trim() || '';
}

// Get link URL from a row.
function getRowLink(block, index) {
  const row = getRow(block, index);
  const link = row?.querySelector('a');

  return link?.getAttribute('href') || '';
}

// Get image from a row.
function getRowImage(block, index) {
  const row = getRow(block, index);
  const picture = row?.querySelector('picture');

  return picture?.cloneNode(true) || null;
}

// Create rich text content.
function createContent(html, className) {
  if (!html) return null;

  const element = document.createElement('div');
  element.className = className;
  element.innerHTML = html;

  return element;
}

// Create CTA button.
function createCTA(label, url) {
  if (!label || !url) return null;

  const link = document.createElement('a');

  link.className = 'button';
  link.href = url;
  link.textContent = label;

  return link;
}

// Create media container.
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

// Create heading and description container.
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

// Render Image Showcase.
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

// Render Video Showcase.
function renderVideoVariant(block, fields) {
  const layout = document.createElement('div');

  layout.className = 'media-spotlight-content';

  const media = createMedia(fields.posterImage);

  const copy = createCopy(
    fields.videoHeading,
    fields.videoDescription,
  );

  if (fields.videoUrl) {
    const videoLink = document.createElement('a');

    videoLink.className = 'media-spotlight-play';
    videoLink.href = fields.videoUrl;
    videoLink.target = '_blank';
    videoLink.rel = 'noopener noreferrer';
    videoLink.textContent = fields.playButtonLabel || 'Watch Video';

    copy.append(videoLink);
  }

  layout.append(media, copy);
  block.append(layout);
}

// Render Text Banner.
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
