using BOs.DTOs;
using BOs.Models;

namespace Service
{
    public interface ICategoryService
    {
        void AddCategory(CreateCategoryRequest request);
        bool CanDeleteCategory(int id);
        void DeleteCategory(int id);
        List<Category> GetAllCategories();
        Category GetCategoryById(int id);
        List<Category> SearchCategories(string? name);
        void UpdateCategory(int id, UpdateCategoryRequest request);
    }
}