import './Buttons.css';

export function Button({ variant = 'primary', size, className = '', children, ...rest }) {
  const classes = ['btn', 'btn--' + variant];
  if (size) classes.push('btn--' + size);
  if (className) classes.push(className);
  return (
    <button type="button" className={classes.join(' ')} {...rest}>
      {children}
    </button>
  );
}

export function IconButton({ className = '', children, ...rest }) {
  return (
    <button type="button" className={'icon-btn ' + className} {...rest}>
      {children}
    </button>
  );
}
