function getTabEntries(tabField) {
  if (!tabField) return [];

  const container = tabField.firstElementChild || tabField;

  const groups = [];
  let currentGroup = [];

  [...container.children].forEach((child) => {
    if (child.tagName === 'HR') {
      if (currentGroup.length) groups.push(currentGroup);
      currentGroup = [];
    } else {
      currentGroup.push(child);
    }
  });
  if (currentGroup.length) groups.push(currentGroup);

  const isBoolText = (el) => ['true', 'false'].includes(el.textContent.trim().toLowerCase());

  return groups.map((group) => {
    const isActive = group.some((el) => el.textContent.trim().toLowerCase() === 'true');

    const labelElement = group.find(
      (el) => !el.querySelector('a[href]') && el.textContent.trim() && !isBoolText(el),
    );

    const link = group.map((el) => el.querySelector('a[href]')).find(Boolean);

    return {
      label: labelElement?.textContent.trim() || '',
      url: link?.getAttribute('href') || '',
      isActive,
    };
  }).filter((tab) => tab.label && tab.url);
}

function appendAuthoredContent(target, source) {
  if (!source) return;

  [...source.childNodes].forEach((node) => {
    target.append(node.cloneNode(true));
  });
}

function getPagePath(url) {
  try {
    const parsedUrl = new URL(url, window.location.origin);
    return parsedUrl.pathname.replace(/\/+$/, '') || '/';
  } catch {
    return '';
  }
}

function decorateTabs(tabs, currentPath) {
  const navigation = document.createElement('nav');
  navigation.className = 'tabbed-page-navigation-tabs';
  navigation.setAttribute('aria-label', 'Related pages');

  const list = document.createElement('ul');
  list.className = 'tabbed-page-navigation-list';

  // If the author checked any tab, trust that. Otherwise fall back to URL matching.
  const hasAuthoredActive = tabs.some((tab) => tab.isActive);

  tabs.forEach((tab) => {
    const item = document.createElement('li');
    item.className = 'tabbed-page-navigation-item';

    const link = document.createElement('a');
    link.className = 'tabbed-page-navigation-link';
    link.href = tab.url;
    link.textContent = tab.label;

    const isActive = hasAuthoredActive
      ? tab.isActive
      : getPagePath(tab.url) === currentPath;

    if (isActive) {
      item.classList.add('active');
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }

    item.append(link);
    list.append(item);
  });

  navigation.append(list);
  return navigation;
}

export default function decorate(block) {
    console.log('BEFORE DECORATION:', block.innerHTML);
console.log('AUTHORED ROWS:', [...block.children].map((row, index) => ({
  index,
  html: row.innerHTML,
  text: row.textContent.trim(),
})));
  const rows = [...block.children];

  // Read the authored fields before rebuilding the block.
  const tabs = getTabEntries(rows[0]);
  const heading = rows[1];
  const description = rows[2];
  const imageRow = rows[3];
  const imageAlt = rows[4]?.textContent.trim() || '';

  const currentPath = getPagePath(window.location.pathname);

  const wrapper = document.createElement('div');
  wrapper.className = 'tabbed-page-navigation-layout';

  // Left content section.
  const content = document.createElement('div');
  content.className = 'tabbed-page-navigation-content';

  if (tabs.length) {
    content.append(decorateTabs(tabs, currentPath));
  }

  if (heading) {
    const headingContainer = document.createElement('div');
    headingContainer.className = 'tabbed-page-navigation-heading';
    appendAuthoredContent(headingContainer, heading);
    content.append(headingContainer);
  }

  if (description) {
    const descriptionContainer = document.createElement('div');
    descriptionContainer.className = 'tabbed-page-navigation-description';
    appendAuthoredContent(descriptionContainer, description);
    content.append(descriptionContainer);
  }

  // Right image section.
  const media = document.createElement('div');
  media.className = 'tabbed-page-navigation-media';

  const authoredImage = imageRow?.querySelector('picture, img');

  if (authoredImage) {
    let picture;

    if (authoredImage.tagName === 'PICTURE') {
      picture = authoredImage.cloneNode(true);
    } else {
      picture = document.createElement('picture');
      picture.append(authoredImage.cloneNode(true));
    }

    const image = picture.querySelector('img');

    if (image && imageAlt) {
      image.alt = imageAlt;
    }

    media.append(picture);
  }

  wrapper.append(content, media);

  block.replaceChildren(wrapper);
  block.classList.add('tabbed-page-navigation-loaded');
}
