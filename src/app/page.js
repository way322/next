'use client';

import { useState, useEffect } from 'react';
import useSWR from 'swr';

const fetcher = (...args) => fetch(...args).then(res => res.json());

export default function Home() {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [isButtonClicked, setIsButtonClicked] = useState(false);

  useEffect(() => {
    const timerId = setTimeout(() => {
      if (searchTerm) {
        setDebouncedSearch(searchTerm);
      }
    }, 500); 

    return () => {
      clearTimeout(timerId);
    };
  }, [searchTerm]);

  const handleSearchClick = () => {
    setIsButtonClicked(true);
    setDebouncedSearch(searchTerm);
  };

  const { data: allPosts, error, isLoading } = useSWR(
    'https://jsonplaceholder.typicode.com/posts',
    fetcher
  );

  const filteredPosts = allPosts
    ? allPosts.filter(post => 
        post.title.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        post.body.toLowerCase().includes(debouncedSearch.toLowerCase())
      )
    : [];

  return (
    <div className="search-app">
      <h1 className="search-title">Поиск по постам</h1>
      
      <div className="search-container">
        <input
          type="text"
          placeholder="Введите текст для поиска..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setIsButtonClicked(false);
          }}
          onKeyPress={(e) => {
            if (e.key === 'Enter') {
              handleSearchClick();
            }
          }}
          className="search-input"
        />
        <button
          onClick={handleSearchClick}
          disabled={!searchTerm}
          className="search-button"
        >
          Найти
        </button>
      </div>

      {isLoading && <p className="loading-message">Загрузка...</p>}
      {error && <p className="error-message">Ошибка загрузки данных</p>}
      
      <div>
        {isButtonClicked && filteredPosts.length === 0 && (
          <p className="no-results">Посты не найдены</p>
        )}
        
        {filteredPosts.map(post => (
          <div key={post.id} className="post-card">
            <h3 className="post-title">{post.title}</h3>
            <p className="post-body">{post.body}</p>
            <div className="post-meta">
              <span>ID пользователя: {post.userId}</span>
              <span>ID поста: {post.id}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}