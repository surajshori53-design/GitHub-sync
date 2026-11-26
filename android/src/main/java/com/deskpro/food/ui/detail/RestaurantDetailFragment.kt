package com.deskpro.food.ui.detail

import android.os.Bundle
import android.view.View
import android.view.animation.DecelerateInterpolator
import androidx.core.view.isVisible
import androidx.fragment.app.Fragment
import androidx.fragment.app.activityViewModels
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import androidx.navigation.fragment.findNavController
import androidx.navigation.fragment.navArgs
import com.deskpro.food.R
import com.deskpro.food.databinding.FragmentRestaurantDetailBinding
import com.google.android.material.appbar.AppBarLayout
import kotlinx.coroutines.launch
import kotlin.math.abs

class RestaurantDetailFragment : Fragment(R.layout.fragment_restaurant_detail) {

    private var _binding: FragmentRestaurantDetailBinding? = null
    private val binding get() = _binding!!

    private val args: RestaurantDetailFragmentArgs by navArgs()
    private val cartViewModel: DeskproCartViewModel by activityViewModels()

    private lateinit var menuAdapter: CategorizedMenuAdapter

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)
        _binding = FragmentRestaurantDetailBinding.bind(view)

        setupStickyHeader()
        setupMenuRecyclerView()
        setupFloatingCartButton()
        observeUiState()
    }

    private fun setupStickyHeader() {
        binding.tvHeroRestaurantName.text = args.restaurantName
        binding.tvStickyRestaurantName.text = args.restaurantName
        binding.tvStickyRating.text = String.format("%.1f", args.rating)

        // Back navigation via Jetpack Navigation Component
        binding.stickyToolbar.setNavigationOnClickListener {
            findNavController().navigateUp()
        }

        // Fade in sticky restaurant name & rating as AppBar collapses
        binding.appBarLayout.addOnOffsetChangedListener(
            AppBarLayout.OnOffsetChangedListener { appBarLayout, verticalOffset ->
                val totalScrollRange = appBarLayout.totalScrollRange.coerceAtLeast(1)
                val collapseFraction = abs(verticalOffset).toFloat() / totalScrollRange
                val stickyAlpha = ((collapseFraction - 0.55f) / 0.45f).coerceIn(0f, 1f)
                binding.stickyTitleContainer.alpha = stickyAlpha
            }
        )

        binding.switchPureVeg.setOnCheckedChangeListener { _, isChecked ->
            cartViewModel.setVegOnlyFilter(isChecked)
        }
    }

    private fun setupMenuRecyclerView() {
        menuAdapter = CategorizedMenuAdapter(
            onToggleCategory = { categoryTitle ->
                cartViewModel.toggleCategoryExpansion(categoryTitle)
            },
            onQuantityChanged = { dishId, delta ->
                cartViewModel.updateDishQuantity(
                    restaurantId = args.restaurantId,
                    dishId = dishId,
                    delta = delta
                )
            }
        )
        binding.rvCategorizedMenu.adapter = menuAdapter
    }

    private fun setupFloatingCartButton() {
        binding.cardFloatingViewCart.setOnClickListener {
            val action = RestaurantDetailFragmentDirections
                .actionRestaurantDetailToCartSheet()
            findNavController().navigate(action)
        }
    }

    private fun observeUiState() {
        viewLifecycleOwner.lifecycleScope.launch {
            viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                cartViewModel.detailUiState(args.restaurantId).collect { state ->
                    menuAdapter.submitList(state.categorizedMenuItems)
                    updateFloatingCartVisibility(
                        itemCount = state.cartItemCount,
                        subtotalInr = state.cartSubtotalInr
                    )
                }
            }
        }
    }

    private fun updateFloatingCartVisibility(itemCount: Int, subtotalInr: Int) {
        val cartCard = binding.cardFloatingViewCart
        if (itemCount > 0) {
            val itemLabel = if (itemCount == 1) "1 item added" else "$itemCount items added"
            binding.tvCartItemCount.text = itemLabel
            binding.tvCartSubtotal.text = "₹$subtotalInr plus taxes"

            if (!cartCard.isVisible) {
                cartCard.translationY = 160f
                cartCard.alpha = 0f
                cartCard.isVisible = true
                cartCard.animate()
                    .translationY(0f)
                    .alpha(1f)
                    .setDuration(220)
                    .setInterpolator(DecelerateInterpolator())
                    .start()
            }
        } else if (cartCard.isVisible) {
            cartCard.animate()
                .translationY(160f)
                .alpha(0f)
                .setDuration(180)
                .withEndAction { cartCard.isVisible = false }
                .start()
        }
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
