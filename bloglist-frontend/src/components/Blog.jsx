import { useState } from "react";
const Blog = ({ blog, onLike, onDelete, user }) => {
  const [isVisible, setIsVisible] = useState(false);
  const blogStyle = {
    paddingTop: 10,
    paddingLeft: 2,
    border: "solid",
    borderWidth: 1,
    marginBottom: 5,
  };
  return (
    <div className="blog" style={blogStyle}>
      <p>
        <span className="title">{blog.title}</span> <span>{blog.author}</span>
        <button className="view" onClick={() => setIsVisible(!isVisible)}>
          {isVisible ? "hide" : "view"}
        </button>
      </p>
      <div style={{ display: isVisible ? "block" : "none" }}>
        <p>{blog.url}</p>
        <p>
          <span className="likes">{blog.likes} likes</span>
          <button className="like" onClick={() => onLike(blog)}>
            like
          </button>
        </p>
        <p>{blog.user?.username}</p>
        {user === blog.user?.username && (
          <button onClick={() => onDelete(blog)}>delete</button>
        )}
      </div>
    </div>
  );
};

export default Blog;
