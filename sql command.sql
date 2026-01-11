
CREATE TABLE refresh_tokens (
  id INT PRIMARY KEY,
  user_id INT,
  token VARCHAR(255),
  expires_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO users (email, password, permissions) 
VALUES ('admin@example.com', '$2y$10$M8s/PJ0TSkVVupkYRUGyT.mHQhEi.3RrECR6ncCL/q/qiCCEYd0MW', '["viewEmployee","updateEmployee", "createEmployee", "viewApplicant","updateApplicant", "createApplicant", "viewDepartment","updateDepartment", "createDepartment", "viewPosition","updatePosition", "createPosition", "viewProfile","updateProfile", "createProfile", "viewUser","updateUser", "createUser", "viewPermission","updatePermission", "createPermission"]');
