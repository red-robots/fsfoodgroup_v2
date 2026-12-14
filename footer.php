	</div><!-- #content -->

	<?php
	$main_logo = get_field("main_logo","option");
	$footer_logos = get_field("footer_logos","option");
	$phone = get_field("phone","option");
	$email = get_field("email","option");
	?>
	<footer id="colophon" class="site-footer" role="contentinfo">
		<div class="wrapper">
			<div class="flexcols">
				<div class="col col1 ft-main-logo">
					<?php if ($main_logo) { ?>
						<img src="<?php echo $main_logo['url'] ?>" alt="<?php echo esc_attr( $main_logo['title'] ) ?>">
					<?php } ?>
				</div>
				<div class="col col2 fsgrouplogos">
					<div class="flexwrap">
					<?php if ($footer_logos) { ?>
						<?php foreach ($footer_logos as $f) { 
							$fsLogo = $f['logo']; 
							$fsLink = $f['link']; 
							$openLink  = '';
							$closeLink = '';
							if($fsLink) {
								$openLink  = '<a href="'.esc_url( $fsLink ).'" target="_blank" rel="noopener">';
								$closeLink = '</a>';
							}
							?>
							<?php if ($fsLogo) { ?>
								<span class="fsgrplogo"><?php echo $openLink; ?><img src="<?php echo $fsLogo['url'] ?>" alt="<?php echo esc_attr( $fsLogo['title'] ) ?>"><?php if ( $fsLink ) { ?><span class="sr new-tab-note"> (opens in a new tab)</span><?php } ?><?php echo $closeLink; ?></span>
							<?php } ?>
							
						<?php } ?>
					<?php } ?>
					</div>
				</div>
				<div class="col col3">
					<?php if ($phone) { ?>
					<div class="ft-contact phone"><a href="tel:<?php echo format_phone_number($phone); ?>"><?php echo $phone ?></a></div>	
					<?php } ?>
					<?php if ($email) { ?>
					<div class="ft-contact email"><a href="mailto:<?php echo antispambot($email,1); ?>"><?php echo antispambot($email); ?></a></div>	
					<?php } ?>
					
					 <!-- Hardcoded Facebook link -->
					   <!-- Social icons wrapper -->
  <div class="ft-social-icons">
    <a href="https://www.facebook.com/fsfoodgroupllc/" target="_blank" rel="noopener noreferrer" aria-label="FS Food Group on Facebook (opens in a new tab)">
      <i class="fa fa-facebook" aria-hidden="true" style='margin-right: 10px;'></i>
    </a>
    <a href="https://www.linkedin.com/company/fs-food-group/posts/?feedView=all" target="_blank" rel="noopener noreferrer" aria-label="FS Food Group on LinkedIn (opens in a new tab)">
      <i class="fa fa-linkedin" aria-hidden="true" style='font-size: 15px;'></i>
    </a>
  </div>
					
					 <a href="/contact-us/" target="_blank" rel="noopener noreferrer">
      Contact us<span class="sr new-tab-note"> (opens in a new tab)</span>
    </a>
					
				</div>
			</div>
		</div><!-- wrapper -->
	</footer><!-- #colophon -->
</div><!-- #page -->

<?php wp_footer(); ?>

</body>
</html>
