* {
  box-sizing: border-box;
}

:root {
  --blue-border: #b8d2f5;
  --blue-glow: rgba(174, 205, 247, 0.22);
  --blue-focus: #7fa9e8;
  --gray: #9699a1;
  --text: #6f7784;
}

html,
body {
  margin: 0;
  min-height: 100%;
  background: #ffffff;
  font-family: Arial, Helvetica, sans-serif;
}

.search-wrap {
  width: min(100% - 28px, 650px);
  margin: 22px auto;
  position: relative;
}

#search-form {
  margin: 0;
}

.search-box {
  width: 100%;
  padding: 9px 17px;

  border: 2px solid var(--blue-border);
  border-radius: 20px;

  background: #ffffff;

  box-shadow: 0 0 0 7px var(--blue-glow);

  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}

.search-box:focus-within {
  border-color: var(--blue-focus);

  box-shadow: 0 0 0 7px rgba(151, 190, 243, 0.27);
}

.search-line {
  min-height: 48px;

  display: flex;
  align-items: center;

  gap: 12px;
}

.search-icon {
  flex: 0 0 30px;

  width: 30px;
  height: 30px;

  fill: none;

  stroke: var(--gray);
  stroke-width: 2.6;

  stroke-linecap: round;
  stroke-linejoin: round;
}

#search-input {
  min-width: 0;
  width: 100%;

  border: 0;
  outline: 0;

  background: transparent;

  color: var(--text);

  font-size: clamp(20px, 3vw, 28px);
  font-weight: 400;

  padding: 0;

  appearance: none;
}

#search-input::placeholder {
  color: var(--gray);
  opacity: 1;
}

#search-input::-webkit-search-cancel-button {
  display: none;
}

#clear-button {
  border: 0;

  background: transparent;

  color: var(--blue-focus);

  font-size: 27px;
  line-height: 1;

  cursor: pointer;

  padding: 0 2px;
}

.suggestions {
  margin: 4px 0 2px;

  border-top: 1px solid #edf3fc;

  overflow: hidden;
}

.suggestion {
  display: block;

  width: 100%;

  border: 0;
  border-bottom: 1px solid #edf3fc;

  background: #ffffff;

  color: #7b8492;

  text-align: left;

  padding: 10px 8px;

  cursor: pointer;

  font-size: 14px;
}

.suggestion:last-child {
  border-bottom: 0;
}

.suggestion:hover,
.suggestion:focus {
  background: #f3f8ff;
  outline: none;
}

.suggestion strong {
  color: #789ed5;
  font-weight: 600;
}

.suggestion small {
  display: block;

  margin-top: 3px;

  color: #9ba3af;

  line-height: 1.35;
}

.answer {
  border-top: 1px solid #edf3fc;

  margin: 5px 0 2px;

  padding: 12px 8px 6px;

  color: var(--text);

  font-size: 14px;
  line-height: 1.5;
}

.answer-title {
  color: var(--blue-focus);

  font-weight: 600;
  font-size: 16px;
}

.answer p {
  margin: 7px 0 9px;
}

.answer a {
  color: var(--blue-focus);

  text-decoration: none;
}

.answer a:hover {
  text-decoration: underline;
}

.status {
  margin: 12px 5px 0;

  color: #a1a8b2;

  font-size: 12px;
}

@media (max-width: 480px) {

  .search-wrap {
    width: calc(100% - 24px);
    margin: 18px auto;
  }

  .search-box {
    padding: 7px 12px;

    border-radius: 17px;

    box-shadow: 0 0 0 5px var(--blue-glow);
  }

  .search-line {
    min-height: 42px;
    gap: 9px;
  }

  .search-icon {
    flex-basis: 26px;

    width: 26px;
    height: 26px;
  }

  #search-input {
    font-size: 21px;
  }
}
