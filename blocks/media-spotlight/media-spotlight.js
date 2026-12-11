
export default function decorate(block) {
  // 1. Read the selected variant.
  const variant = getRowText(block, 0).toLowerCase() || 'image';

  // 2. Extract all authored values before removing original rows.
  const fields = {
    image: getRowImage(block, 1),

    // Image variant
    heading: getRowHTML(block, 2),
    description: getRowHTML(block, 3),
    ctaText: getRowText(block, 4),
    ctaUrl: getRowLink(block, 5) || getRowText(block, 5),

    // Video variant
    poster: getRowImage(block, 6),
    videoHeading: getRowHTML(block, 7),
    videoDescription: getRowHTML(block, 8),
    videoUrl: getRowLink(block, 9) || getRowText(block, 9),
    playLabel: getRowText(block, 10),

    // Banner variant
    bannerHeading: getRowHTML(block, 11),
    bannerDescription: getRowHTML(block, 12),
    theme: getRowText(block, 13).toLowerCase(),
    bannerCtaText: getRowText(block, 14),
    bannerCtaUrl: getRowLink(block, 15) || getRowText(block, 15),
  };

  // 3. Remove original authored rows.
  block.replaceChildren();

  // 4. Apply block and variant classes.
  block.classList.add('media-spotlight', `variant-${variant}`);

  // 5. Apply theme if one has been authored.
  if (fields.theme) {
    block.classList.add(`theme-${fields.theme}`);
  }

  // 6. Render the selected variant.
  switch (variant) {
    case 'image':
      renderImageVariant(block, fields);
      break;

    case 'video':
      fields.heading = fields.videoHeading;
      fields.description = fields.videoDescription;
      renderVideoVariant(block, fields);
      break;

    case 'banner':
      fields.heading = fields.bannerHeading;
      fields.description = fields.bannerDescription;
      fields.ctaText = fields.bannerCtaText;
      fields.ctaUrl = fields.bannerCtaUrl;
      renderBannerVariant(block, fields);
      break;

    default:
      block.textContent = `Unsupported Media Spotlight variant: ${variant}`;
  }
}

function getRow(block, index) {
  return block.children[index] || null;
}

function getRowText(block, index) {
  return getRow(block, index)?.textContent?.trim() || '';
}

function getRowHTML(block, index) {
  const row = getRow(block, index);
  const cell = row?.firstElementChild;
  return cell?.innerHTML?.trim() || '';
}

function getRowLink(block, index) {
  const row = getRow(block, index);
  const link = row?.querySelector('a');
  return link?.getAttribute('href') || '';
}

function getRowImage(block, index) {
  const row = getRow(block, index);
  const picture = row?.querySelector('picture');
  return picture?.cloneNode(true) || null;
}

function createContent(html, className) {
  const element = document.createElement('div');
  element.className = className;
  element.innerHTML = html;
  return element;
}

function createCTA(label, url) {
  if (!label || !url) return null;

  const link = document.createElement('a');
  link.className = 'button';
  link.href = url;
  link.textContent = label;
  return link;
}

function createMedia(picture) {
  const media = document.createElement('div');
  media.className = 'media-spotlight-media';

  if (picture) {
    media.append(picture);
  }

  return media;
}

function createCopy(heading, description) {
  const copy = document.createElement('div');
  copy.className = 'media-spotlight-copy';

  copy.append(createContent(heading, 'media-spotlight-heading'));
  copy.append(createContent(description, 'media-spotlight-description'));

  return copy;
}

function renderImageVariant(block, fields) {
  const layout = document.createElement('div');
  layout.className = 'media-spotlight-content';

  const media = createMedia(fields.image);
  const copy = createCopy(fields.heading, fields.description);

  const cta = createCTA(fields.ctaText, fields.ctaUrl);
  if (cta) copy.append(cta);

  layout.append(media, copy);
  block.append(layout);
}

function renderVideoVariant(block, fields) {
  const layout = document.createElement('div');
  layout.className = 'media-spotlight-content';

  const media = createMedia(fields.poster);
  const copy = createCopy(fields.heading, fields.description);

  if (fields.videoUrl) {
    const videoLink = document.createElement('a');
    videoLink.className = 'media-spotlight-play';
    videoLink.href = fields.videoUrl;
    videoLink.target = '_blank';
    videoLink.rel = 'noopener noreferrer';
    videoLink.textContent = fields.playLabel || 'Watch Video';
    copy.append(videoLink);
  }

  layout.append(media, copy);
  block.append(layout);
}

function renderBannerVariant(block, fields) {
  const content = document.createElement('div');
  content.className = 'media-spotlight-banner-content';

  content.append(createContent(fields.heading, 'media-spotlight-heading'));
  content.append(createContent(fields.description, 'media-spotlight-description'));

  const cta = createCTA(fields.ctaText, fields.ctaUrl);
  if (cta) content.append(cta);

  block.append(content);
}