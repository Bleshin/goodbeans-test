IF DB_ID('GoodBeansDB') IS NULL
    CREATE DATABASE GoodBeansDB;
GO

USE GoodBeansDB;
GO

--Tabla Users
IF OBJECT_ID('dbo.Users', 'U') IS NOT NULL DROP TABLE dbo.Users;
GO

CREATE TABLE dbo.Users (
    Id           INT IDENTITY(1,1) PRIMARY KEY,
    Email        NVARCHAR(256)  NOT NULL,
    PasswordHash NVARCHAR(100)  NOT NULL,
    Role         NVARCHAR(20)   NOT NULL DEFAULT 'User',
    CONSTRAINT UQ_Users_Email UNIQUE (Email)
);
GO

--Tabla Products
IF OBJECT_ID('dbo.Products', 'U') IS NOT NULL DROP TABLE dbo.Products;
GO

CREATE TABLE dbo.Products (
    Id          INT IDENTITY(1,1) PRIMARY KEY,
    Name        NVARCHAR(150)  NOT NULL,
    Description NVARCHAR(500)  NULL,
    Price       DECIMAL(18,2)  NOT NULL CHECK (Price > 0),
    Stock       INT            NOT NULL DEFAULT 0 CHECK (Stock >= 0),
    ProductType NVARCHAR(50)   NOT NULL
);
GO

--Datos de Usuarios
--Credenciales en texto plano (solo para desarrollo):
--admin@goodbeans.com / admin123
--user@goodbeans.com  / user123
--Hashes generados con bcrypt (work factor 11).
INSERT INTO dbo.Users (Email, PasswordHash, Role) VALUES
('admin@goodbeans.com', '$2b$11$EqHB9E1i5eir.C4wUN8tpu/c1LkF/6SFHnz4lE99QR3INVH.GV6pu', 'Admin'),
('user@goodbeans.com',  '$2b$11$ze7NHQrRMwRUVN4DmRbONuCNCtb5clt7t8nTQr9L90iYTX3it2qCe', 'User');
GO

--Datos de Productos
INSERT INTO dbo.Products (Name, Description, Price, Stock, ProductType) VALUES
('Pacamara Honey', 'Combina la emblematica variedad salvadoreña Pacamara con un metodo de beneficio honey. Destaca por sus notas dulces a panela, caramelo, chocolate y frutas.', 12.99, 20, 'Alimentos'),
('Gesha Natural', 'Grano de cafe que fusiona la delicada elegancia floral y citrica de la variedad con la intensa dulzura y notas a frutas tropicales que le aporta su secado con la cereza entera.', 14.99, 7, 'Alimentos'),
('Sidra Anaerobico', 'Variedad exotica y exclusiva que, gracias a una fermentación sin oxigeno, ofrece una taza intensamente dulce, frutal y compleja con notas licorosas y florales.', 19.99, 15, 'Alimentos'),
('Dripper Hario v60', 'Metodo de extracción por goteo, reconocido por su agulo de cono de 60 grados y sus estrias en espiral.)', 39.99, 5, 'Accesorios'),
('Filtro v60', 'Componente esencial diseñado con una forma conica de 60 grados para usarse en el famoso metodo de extracción de cafe por goteo V60.', 20.00, 10, 'Accesorios')
GO
