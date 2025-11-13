using BOs.DTOs;
using BOs.Models;
using Repository;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Service
{
    public class CategoryService : ICategoryService
    {
        private readonly ICategoryRepository _repository;
        public CategoryService(ICategoryRepository repository)
        {
            _repository = repository;
        }
        public List<Category> GetAllCategories() => _repository.GetAllCategories();

        public Category GetCategoryById(int id) => _repository.GetCategoryById(id);

        public void AddCategory(CreateCategoryRequest request)
        {
            var category = new Category
            {
                CategoryName = request.CategoryName,
                CategoryDescription = request.CategoryDescription,
                ParentCategoryId = request.ParentCategoryId,
                IsActive = request.IsActive
            };

            _repository.AddCategory(category);
        }

        public void UpdateCategory(int id, UpdateCategoryRequest request)
        {
            var existingCategory = _repository.GetCategoryById(id);
            if (existingCategory == null)
            {
                throw new ArgumentException($"Category with ID {id} does not exist.");
            }

            existingCategory.CategoryName = request.CategoryName;
            existingCategory.CategoryDescription = request.CategoryDescription;
            existingCategory.ParentCategoryId = request.ParentCategoryId;
            existingCategory.IsActive = request.IsActive;

            _repository.UpdateCategory(existingCategory);
        }

        public void DeleteCategory(int id)
        {
            // Check if category is being used by any news articles
            if (!_repository.CanDeleteCategory(id))
            {
                throw new InvalidOperationException("Cannot delete this category because it is being used by one or more news articles.");
            }

            _repository.DeleteCategory(id);
        }

        public bool CanDeleteCategory(int id) => _repository.CanDeleteCategory(id);
        public List<Category> SearchCategories(string? name) => _repository.SearchCategories(name);
    }
}
