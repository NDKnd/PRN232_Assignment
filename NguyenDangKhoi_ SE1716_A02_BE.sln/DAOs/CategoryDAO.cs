using BOs.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DAOs
{
    public class CategoryDAO
    {
        private FunewsManagementSystemDbContext _context;
        private static CategoryDAO _instance;
        public CategoryDAO(FunewsManagementSystemDbContext context)
        {
            _context = context;
        }
        public static CategoryDAO Instance
        {
            get
            {
                if (_instance == null)
                {
                    var context = new FunewsManagementSystemDbContext();
                    _instance = new CategoryDAO(context);
                }
                return _instance;
            }
        }
        public List<Category> GetAllCategories() => _context.Categories.ToList();
        public Category? GetCategoryById(int id) => _context.Categories.Find(id);
        public void AddCategory(Category category)
        {
            // Tạo context mới với tracking enabled
            using (var context = new FunewsManagementSystemDbContext())
            {
                context.ChangeTracker.QueryTrackingBehavior = Microsoft.EntityFrameworkCore.QueryTrackingBehavior.TrackAll;

                context.Categories.Add(category);
                context.SaveChanges();
            }
        }
        public void UpdateCategory(Category category)
        {
            // Tạo context mới với tracking enabled
            using (var context = new FunewsManagementSystemDbContext())
            {
                context.ChangeTracker.QueryTrackingBehavior = Microsoft.EntityFrameworkCore.QueryTrackingBehavior.TrackAll;

                var existingCategory = context.Categories.Find(category.CategoryId);
                if (existingCategory != null)
                {
                    existingCategory.CategoryName = category.CategoryName;
                    existingCategory.CategoryDescription = category.CategoryDescription;
                    existingCategory.ParentCategoryId = category.ParentCategoryId;
                    existingCategory.IsActive = category.IsActive;

                    context.SaveChanges();
                }
            }
        }
        public void DeleteCategory(int id)
        {
            // Tạo context mới với tracking enabled
            using (var context = new FunewsManagementSystemDbContext())
            {
                context.ChangeTracker.QueryTrackingBehavior = Microsoft.EntityFrameworkCore.QueryTrackingBehavior.TrackAll;

                var category = context.Categories.Find(id);
                if (category != null)
                {
                    context.Categories.Remove(category);
                    context.SaveChanges();
                }
            }
        }
        public bool CanDeleteCategory(int id) => !_context.NewsArticles.Any(na => na.CategoryId == id);
        public List<Category> SearchCategories(string name) => _context.Categories.Where(c => c.CategoryName == name).ToList();
    }
}
