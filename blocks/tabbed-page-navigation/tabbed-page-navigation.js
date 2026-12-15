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

  return groups.map((group) => {
    const labelElement = group.find(
      (el) => !el.querySelector('a[href]') && el.textContent.trim(),
    );
    const link = group.map((el) => el.querySelector('a[href]')).find(Boolean);

    return {
      label: labelElement?.textContent.trim() || '',
      url: link?.getAttribute('href') || '',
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
    const { pathname } = new URL(url, window.location.origin);
    return pathname.replace(/\.html$/, '').replace(/\/+$/, '') || '/';
  } catch {
    return '';
  }
}

function decorateTabs(tabs, currentPath, activeIndex) {
  const navigation = document.createElement('nav');
  navigation.className = 'tabbed-page-navigation-tabs';
  navigation.setAttribute('aria-label', 'Related pages');

  const list = document.createElement('ul');
  list.className = 'tabbed-page-navigation-list';

  tabs.forEach((tab, index) => {
    const item = document.createElement('li');
    item.className = 'tabbed-page-navigation-item';

    const link = document.createElement('a');
    link.className = 'tabbed-page-navigation-link';
    link.href = tab.url;
    link.textContent = tab.label;

    // Author's choice wins; otherwise match the current page URL.
    const isActive = activeIndex >= 0
      ? index === activeIndex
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
  const rows = [...block.children];

  const tabs = getTabEntries(rows[0]);
  const heading = rows[1];
  const description = rows[2];
  const imageRow = rows[3];
  const imageAlt = rows[4]?.textContent.trim() || '';
  const activePosition = parseInt(rows[5]?.textContent.trim(), 10);
  const activeIndex = Number.isNaN(activePosition) ? -1 : activePosition - 1;

  const currentPath = getPagePath(window.location.pathname);

  const wrapper = document.createElement('div');
  wrapper.className = 'tabbed-page-navigation-layout';

  const content = document.createElement('div');
  content.className = 'tabbed-page-navigation-content';

  if (tabs.length) {
    content.append(decorateTabs(tabs, currentPath, activeIndex));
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

  const media = document.createElement('div');
  media.className = 'tabbed-page-navigation-media';

  const authoredImage = imageRow?.querySelector('picture, img');

  if (authoredImage) {
    const picture = authoredImage.tagName === 'PICTURE'
      ? authoredImage.cloneNode(true)
      : Object.assign(document.createElement('picture'), {});
    if (authoredImage.tagName !== 'PICTURE') {
      picture.append(authoredImage.cloneNode(true));
    }

    const image = picture.querySelector('img');
    if (image && imageAlt) image.alt = imageAlt;

    media.append(picture);
  }

  wrapper.append(content, media);

  block.replaceChildren(wrapper);
  block.classList.add('tabbed-page-navigation-loaded');
}