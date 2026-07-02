import Category from "../models/category.model.js";

export const createCategory = async (req, res, next) => {
  try {
    const { name, nameAr, slug, image, parent, isActive, descriptionAr } = req.body;

    if (!name || !slug) {
      const error = new Error("Name and slug are required");
      error.statusCode = 400;
      return next(error);
    }

    const existingCategory = await Category.findOne({
      $or: [{ name: name.trim() }, { slug: slug.trim().toLowerCase() }],
    });

    if (existingCategory) {
      const error = new Error("Category name or slug already exists");
      error.statusCode = 409;
      return next(error);
    }

    if (parent) {
      const parentCategory = await Category.findById(parent);

      if (!parentCategory) {
        const error = new Error("Parent category not found");
        error.statusCode = 404;
        return next(error);
      }
    }

    const category = await Category.create({
      name: name.trim(),
      nameAr: nameAr?.trim() || "",
      descriptionAr: descriptionAr?.trim() || "",
      slug: slug.trim().toLowerCase(),
      image: image || null,
      parent: parent || null,
      isActive: typeof isActive === "boolean" ? isActive : true,
    });

    return res.status(201).json({
      success: true,
      message: "Category created successfully",
      category,
    });
  } catch (error) {
    next(error);
  }
};

export const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find()
      .populate("parent", "name nameAr slug")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: categories.length,
      categories,
    });
  } catch (error) {
    next(error);
  }
};

export const getCategoryById = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id).populate(
      "parent",
      "name nameAr slug"
    );

    if (!category) {
      const error = new Error("Category not found");
      error.statusCode = 404;
      return next(error);
    }

    return res.status(200).json({
      success: true,
      category,
    });
  } catch (error) {
    next(error);
  }
};

export const updateCategory = async (req, res, next) => {
  try {
    const { name, nameAr, descriptionAr, slug, image, parent, isActive } = req.body;

    const category = await Category.findById(req.params.id);

    if (!category) {
      const error = new Error("Category not found");
      error.statusCode = 404;
      return next(error);
    }

    if (parent) {
      if (parent === req.params.id) {
        const error = new Error("Category cannot be its own parent");
        error.statusCode = 400;
        return next(error);
      }

      const parentCategory = await Category.findById(parent);

      if (!parentCategory) {
        const error = new Error("Parent category not found");
        error.statusCode = 404;
        return next(error);
      }
    }

    if (name && name.trim() !== category.name) {
      const existingName = await Category.findOne({
        name: name.trim(),
        _id: { $ne: req.params.id },
      });

      if (existingName) {
        const error = new Error("Category name already exists");
        error.statusCode = 409;
        return next(error);
      }

      category.name = name.trim();
    }

    if (slug && slug.trim().toLowerCase() !== category.slug) {
      const existingSlug = await Category.findOne({
        slug: slug.trim().toLowerCase(),
        _id: { $ne: req.params.id },
      });

      if (existingSlug) {
        const error = new Error("Category slug already exists");
        error.statusCode = 409;
        return next(error);
      }

      category.slug = slug.trim().toLowerCase();
    }

    if (image !== undefined) {
      category.image = image;
    }

    if (parent !== undefined) {
      category.parent = parent || null;
    }

    if (typeof isActive === "boolean") {
      category.isActive = isActive;
    }

    if (nameAr !== undefined) category.nameAr = nameAr;
    if (descriptionAr !== undefined) category.descriptionAr = descriptionAr;

    const updatedCategory = await category.save();

    return res.status(200).json({
      success: true,
      message: "Category updated successfully",
      category: updatedCategory,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      const error = new Error("Category not found");
      error.statusCode = 404;
      return next(error);
    }

    const hasChildren = await Category.findOne({ parent: category._id });

    if (hasChildren) {
      const error = new Error(
        "Cannot delete category because it has subcategories"
      );
      error.statusCode = 400;
      return next(error);
    }

    await category.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const getCategoryBySlug = async (req, res) => {
  const category = await Category.findOne({ slug: req.params.slug }).populate(
    "parent",
    "name nameAr slug"
  );

  if (!category) {
    return res.status(404).json({
      success: false,
      message: "Category not found",
    });
  }

  res.status(200).json({
    success: true,
    category,
  });
};
