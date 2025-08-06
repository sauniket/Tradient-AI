import React from 'react';
import styles from '../styles/Loader.module.css';

function Loader({ size = 'medium', text = 'Loading...' }) {
  return (
    <div className={styles.loaderContainer}>
      <div className={`${styles.spinner} ${styles[size]}`}>
        <div className={styles.bounce1}></div>
        <div className={styles.bounce2}></div>
        <div className={styles.bounce3}></div>
      </div>
      {text && <p className={styles.loadingText}>{text}</p>}
    </div>
  );
}

export default Loader; 