
function getText(element) {
  return element?.textContent?.trim() || '';
}

function getLink(element) {
  return element?.querySelector('a')?.getAttribute('href')
    || element?.textContent?.trim()
    || '';
}

function getImage(element) {
  return element?.querySelector('picture img')
    || element?.querySelector('img');
}

function getField(block, name) {
  return block.querySelector(`[data-aue-prop="${name}"]`)
    || block.querySelector(`[data-field="${name}"]`);
}

function createElement(tag, className, content) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (content !== undefined) element.textContent = content;
  return element;
}

function createHeading(html) {
  const wrapper = document.createElement('div');
  wrapper.innerHTML = html || '';
  const heading = wrapper.querySelector('h1, h2, h3, h4, h5, h6');

  if (heading) return heading;

  const fallback = document.createElement('h2');
  fallback.textContent = getText(wrapper);
  return fallback;
}

function createDescription(html) {
  const wrapper = document.createElement('div');
  wrapper.innerHTML = html || '';
  return wrapper;
}

function createCTA(label, url) {
  if (!label || !url) return null;

  const link = document.createElement('a');
  link.className = 'button';
  link.href = url;
  link.textContent = label;
  return link;
}

function renderImageVariant(block, fields) {
  const section = createElement('div', 'media-spotlight-content');
  const media = createElement('div', 'media-spotlight-media');

  const image = getImage(fields.image);
  if (image) {
    const picture = image.closest('picture');
    media.append(picture ? picture.cloneNode(true) : image.cloneNode(true));
  }

  const content = createElement('div', 'media-spotlight-copy');

  content.append(createHeading(fields.heading));
  content.append(createDescription(fields.description));

  const cta = createCTA(fields.ctaText, fields.ctaUrl);
  if (cta) content.append(cta);

  section.append(media, content);
  block.append(section);
}

function renderVideoVariant(block, fields) {
  const section = createElement('div', 'media-spotlight-content');
  const media = createElement('div', 'media-spotlight-media');

  const poster = getImage(fields.poster);
  if (poster) {
    const picture = poster.closest('picture');
    media.append(picture ? picture.cloneNode(true) : poster.cloneNode(true));
  }

  const content = createElement('div', 'media-spotlight-copy');
  content.append(createHeading(fields.heading));
  content.append(createDescription(fields.description));

  if (fields.videoUrl) {
    const videoLink = createElement(
      'a',
      'media-spotlight-play',
      fields.playLabel || 'Watch Video',
    );
    videoLink.href = fields.videoUrl;
    videoLink.target = '_blank';
    videoLink.rel = 'noopener noreferrer';
    content.append(videoLink);
  }

  section.append(media, content);
  block.append(section);
}

function renderBannerVariant(block, fields) {
  block.classList.add(`theme-${fields.theme || 'light'}`);

  const content = createElement('div', 'media-spotlight-banner-content');

  content.append(createHeading(fields.heading));
  content.append(createDescription(fields.description));

  const cta = createCTA(fields.ctaText, fields.ctaUrl);
  if (cta) content.append(cta);

  block.append(content);
}

export default function decorate(block) {
  const variant = getText(getField(block, 'variant')) || 'image';

  const fields = {
    image: getField(block, 'image'),
    poster: getField(block, 'posterImage'),
    heading: '',
    description: '',
    ctaText: '',
    ctaUrl: '',
    videoUrl: getText(getField(block, 'videoUrl')),
    playLabel: getText(getField(block, 'playButtonLabel')),
    theme: getText(getField(block, 'backgroundTheme')),
  };

  if (variant === 'image') {
    fields.heading = getText(getField(block, 'imageHeading'));
    fields.description = getText(getField(block, 'imageDescription'));
    fields.ctaText = getText(getField(block, 'imageCtaText'));
    fields.ctaUrl = getLink(getField(block, 'imageCtaUrl'));
  } else if (variant === 'video') {
    fields.heading = getText(getField(block, 'videoHeading'));
    fields.description = getText(getField(block, 'videoDescription'));
  } else if (variant === 'banner') {
    fields.heading = getText(getField(block, 'bannerHeading'));
    fields.description = getText(getField(block, 'bannerDescription'));
    fields.ctaText = getText(getField(block, 'bannerCtaText'));
    fields.ctaUrl = getLink(getField(block, 'bannerCtaUrl'));
  }

  block.classList.add('media-spotlight', `variant-${variant}`);

  if (variant === 'image') {
    renderImageVariant(block, fields);
  } else if (variant === 'video') {
    renderVideoVariant(block, fields);
  } else if (variant === 'banner') {
    renderBannerVariant(block, fields);
  }
}
