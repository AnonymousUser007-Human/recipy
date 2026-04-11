import { Route, Routes } from "react-router-dom";
import Register from "./components/auth/Register";
import Login from "./components/auth/Login";
import ForgotPassword from "./components/auth/ForgotPassword";
import ResetPassword from "./components/auth/ResetPassword";
import Home from "./pages/Home";
import About from "./pages/About";
import Profile from "./components/auth/Profile";
import Recipe from "./components/recipe/Recipe";
import RecipeById from "./components/recipe/RecipeById";
import MyRecipes from "./components/recipe/MyRecipes";
import EditRecipe from "./components/recipe/EditRecipe";
import CategoryRecipe from "./components/category/CategoryRecipe";
import Search from "./components/Search";
import { Toaster } from "react-hot-toast";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AdminRoute } from "./components/admin/AdminRoute";
import { RequireAdminPermission } from "./components/admin/RequireAdminPermission";
import NotFound from "./pages/NotFound";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminRoles from "./pages/admin/AdminRoles";

const App = () => (
  <>
    <Toaster
      position="top-center"
      toastOptions={{
        className: "!rounded-2xl !border !border-border !bg-surface !text-ink !shadow-card !font-sans",
        duration: 4000,
        style: { fontSize: "0.875rem" },
        success: { iconTheme: { primary: "#9c2c12", secondary: "#fff" } },
        error: { iconTheme: { primary: "#b91c1c", secondary: "#fff" } },
      }}
    />
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Public: browse recipes without an account */}
      <Route index element={<Home />} />
      <Route path="about" element={<About />} />
      <Route path="search" element={<Search />} />
      <Route path="recipe/category/:id" element={<CategoryRecipe />} />
      <Route path="recipe/:id" element={<RecipeById />} />

      <Route element={<ProtectedRoute />}>
        <Route path="profile" element={<Profile />} />
        <Route path="myrecipes" element={<MyRecipes />} />
        <Route path="recipe" element={<Recipe />} />
        <Route path="recipe/edit/:id" element={<EditRecipe />} />
        <Route path="admin" element={<AdminRoute />}>
          <Route index element={<AdminDashboard />} />
          <Route element={<RequireAdminPermission permission="admin.users.view" />}>
            <Route path="users" element={<AdminUsers />} />
            <Route path="roles" element={<AdminRoles />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  </>
);

export default App;
