import { useState, useEffect, useRef, flushSync } from "react";
import Blog from "./components/Blog";
import blogService from "./services/blogs";
import loginService from "./services/login";
import LoginForm from "./components/LoginForm";
import BlogForm from "./components/BlogForm";
import Notification from "./components/Notification";
import Togglable from "./components/Togglable";
import "./index.css";

const App = () => {
  const [user, setUser] = useState(null);
  const [blogs, setBlogs] = useState([]);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [notification, setNotification] = useState({ message: null });

  const handleLogin = async e => {
    e.preventDefault();
    try {
      const user = await loginService.login({
        username,
        password,
      });
      setUser(user);
      blogService.setToken(user.token);
      window.localStorage.setItem("loggedBlogAppUser", JSON.stringify(user));
      setUsername("");
      setPassword("");
      setNotification({ message: null, isError: false });
    } catch (exception) {
      setNotification({ message: "Wrong username or password", isError: true });
      setTimeout(() => {
        setNotification({ message: null, isError: false });
      }, 5000);
    }
  };

  const blogFormRef = useRef();

  useEffect(() => {
    const loggedUserJSON = window.localStorage.getItem("loggedBlogAppUser");
    if (loggedUserJSON) {
      const user = JSON.parse(loggedUserJSON);
      setUser(user);
      blogService.setToken(user.token);
    }
  }, []);

  useEffect(() => {
    blogService.getAll().then(blogs => setBlogs(blogs));
  }, []);

  const addNewBlog = async blog => {
    try {
      const newBlog = await blogService.create(blog);
      setNotification({
        message: `a new blog ${newBlog.title} by ${newBlog.author} added`,
      });
      setBlogs(pre => [...pre, newBlog]);
      await blogFormRef.current.toggleVisibility();

      setTimeout(() => {
        setNotification({ message: null });
      }, 5000);
    } catch (exception) {
      setNotification({ message: "Something went wrong", isError: true });
      setTimeout(() => {
        setNotification({ message: null });
      }, 5000);
    }
  };

  const handleLike = async blog => {
    try {
      const updatedBlog = await blogService.update(blog.id, {
        ...blog,
        likes: blog.likes + 1,
      });

      setBlogs(pre =>
        pre
          .map(b => (b.id === blog.id ? updatedBlog : b))
          .sort((a, b) => b.likes - a.likes)
      );
    } catch (exception) {
      setNotification({ message: "Something went wrong", isError: true });
      setTimeout(() => {
        setNotification({ message: null });
      }, 5000);
    }
  };

  const handleDeleteBlog = async blog => {
    const confirm = window.confirm(
      `Remove blog ${blog.title} by ${blog.author}`
    );
    if (!confirm) return;
    await blogService.remove(blog.id);
    try {
      setBlogs(pre => pre.filter(b => b.id !== blog.id));
    } catch (exception) {
      setNotification({ message: "Cannot Delete", isError: true });
      setTimeout(() => {
        setNotification({ message: null });
      }, 5000);
    }
  };

  const handleLogout = () => {
    setUser(null);
    window.localStorage.removeItem("loggedBlogAppUser");
  };

  if (user === null) {
    return (
      <div>
        <h2>log in to application</h2>
        <Notification {...notification} />
        <LoginForm
          onSubmit={handleLogin}
          notification={notification}
          username={username}
          password={password}
          handleChangeUsername={e => setUsername(e.target.value)}
          handleChangePassword={e => setPassword(e.target.value)}
        />
      </div>
    );
  }

  return (
    <div>
      <h2>blogs</h2>
      <p>
        {user.username} logged in <button onClick={handleLogout}>logout</button>
      </p>

      <Notification {...notification} />

      <Togglable buttonLabel="create new blog" ref={blogFormRef}>
        <BlogForm createBlog={addNewBlog} />
      </Togglable>

      <div>
        {blogs.length > 0 &&
          blogs.map(blog => (
            <Blog
              key={blog.id}
              blog={blog}
              onLike={handleLike}
              onDelete={handleDeleteBlog}
              user={user.username}
            />
          ))}
      </div>
    </div>
  );
};

export default App;
